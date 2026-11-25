// widget-eval.ts
// Reine Logik ohne Angular: WidgetDef + Kanäle einer Runde -> Chart-Serien.

// ---------- Kanäle ----------

export type LapChannels = Record<string, number[]>;

type ChannelRole = 'axis' | 'value' | 'position';

export const CHANNEL_META: Record<string, { label: string; unit: string; role: ChannelRole }> = {
  distM: { label: 'Distanz', unit: 'm', role: 'axis' },
  timeMs: { label: 'Zeit', unit: 'ms', role: 'axis' },
  s: { label: 'Spline', unit: '', role: 'axis' },
  speedKmh: { label: 'Speed', unit: 'km/h', role: 'value' },
  throttle: { label: 'Gas', unit: '', role: 'value' },
  brake: { label: 'Bremse', unit: '', role: 'value' },
  steer: { label: 'Lenkwinkel', unit: '°', role: 'value' },
  gear: { label: 'Gang', unit: '', role: 'value' },
  x: { label: 'Pos X', unit: 'm', role: 'position' },
  z: { label: 'Pos Z', unit: 'm', role: 'position' },
};

/** Einzige Stelle, an der ungetypte DB-Daten in LapChannels umgewandelt werden. */
export function parseChannels(raw: unknown): LapChannels {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw new Error('channels ist kein Objekt');
  }
  const out: LapChannels = {};
  for (const [key, val] of Object.entries(raw)) {
    if (Array.isArray(val) && val.every((v) => typeof v === 'number')) {
      out[key] = val as number[];
    }
  }
  return out;
}

// ---------- Widget-Modell ----------

export type BinaryOp = 'add' | 'subtract' | 'multiply' | 'divide';

export type Expr =
  | { channel: string }
  | { op: BinaryOp; left: Expr; right: Expr }
  | { op: 'smooth'; input: Expr; window: number };

export interface WidgetDef {
  version: 1;
  type: 'line' | 'scatter';
  x: Expr | null;
  y: Expr[];
}

export interface Series {
  label: string;
  x: number[];
  y: number[];
}
export interface ChartData {
  series: Series[];
  errors: string[];
}

// ---------- Auswertung ----------

class MissingChannelError extends Error {
  constructor(channel: string) {
    super(`Kanal "${channel}" fehlt`);
  }
}

export function evaluateExpr(e: Expr, ch: LapChannels): number[] {
  if ('channel' in e) {
    const data = ch[e.channel];
    if (!data) throw new MissingChannelError(e.channel);
    return data;
  }
  switch (e.op) {
    case 'smooth':
      return movingAverage(evaluateExpr(e.input, ch), e.window);
    default: {
      const a = evaluateExpr(e.left, ch);
      const b = evaluateExpr(e.right, ch);
      const n = Math.min(a.length, b.length);
      const out = new Array<number>(n);
      for (let i = 0; i < n; i++) out[i] = binary(e.op, a[i], b[i]);
      return out;
    }
  }
}

function binary(op: BinaryOp, a: number, b: number): number {
  switch (op) {
    case 'add':
      return a + b;
    case 'subtract':
      return a - b;
    case 'multiply':
      return a * b;
    case 'divide':
      return b === 0 ? NaN : a / b; // NaN = Lücke im Chart
  }
}

/** Zentrierter gleitender Mittelwert, O(n). */
function movingAverage(v: number[], window: number): number[] {
  const half = Math.floor(window / 2);
  const out = new Array<number>(v.length);
  let sum = 0,
    count = 0,
    lo = 0,
    hi = -1;
  for (let i = 0; i < v.length; i++) {
    const newHi = Math.min(v.length - 1, i + half);
    const newLo = Math.max(0, i - half);
    while (hi < newHi) {
      sum += v[++hi];
      count++;
    }
    while (lo < newLo) {
      sum -= v[lo++];
      count--;
    }
    out[i] = sum / count;
  }
  return out;
}

export function exprLabel(e: Expr): string {
  if ('channel' in e) return CHANNEL_META[e.channel]?.label ?? e.channel;
  if (e.op === 'smooth') return `glatt(${exprLabel(e.input)})`;
  const sym: Record<BinaryOp, string> = { add: '+', subtract: '−', multiply: '×', divide: '÷' };
  return `${exprLabel(e.left)} ${sym[e.op]} ${exprLabel(e.right)}`;
}

/** Ein Widget für EINE Runde auswerten. channels = null heißt: noch nichts geladen. */
export function evaluateWidget(w: WidgetDef, channels: LapChannels | null): ChartData {
  const series: Series[] = [];
  const errors: string[] = [];
  if (!channels || !w.x || w.y.length === 0) return { series, errors };

  let x: number[];
  try {
    x = evaluateExpr(w.x, channels);
  } catch (err) {
    return { series, errors: [(err as Error).message] };
  }

  for (const yExpr of w.y) {
    try {
      const y = evaluateExpr(yExpr, channels);
      const n = Math.min(x.length, y.length);
      series.push({ label: exprLabel(yExpr), x: x.slice(0, n), y: y.slice(0, n) });
    } catch (err) {
      errors.push((err as Error).message);
    }
  }
  return { series, errors };
}
