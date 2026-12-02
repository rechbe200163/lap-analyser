import { Component, computed, input, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { NgxEchartsDirective } from 'ngx-echarts';
import type { ECharts, EChartsOption, LineSeriesOption } from 'echarts';
import { Telemetry } from '../data/telemtry.service';

const Y_AXIS_WIDTH = 52; // linker Rand beider Grids → Plotbereiche fluchten

/** Liest eine CSS-Variable (z. B. Zard-Theme-Tokens wie --border) */
const css = (v: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(v).trim() || fallback;

/** Payload des ECharts-Events 'updateAxisPointer' (nicht sauber typisiert in echarts) */
interface AxisPointerEvent {
  axesInfo?: { axisDim: string; axisIndex: number; value: number }[];
}

@Component({
  selector: 'app-lap-times-chart',
  imports: [NgxEchartsDirective, DecimalPipe],
  template: `
    <!-- Werte an der Cursor-Position -->
    <div class="flex h-6 items-center gap-4 pl-14 font-mono text-xs tabular-nums text-zinc-600">
      @if (readout(); as r) {
        <span>{{ r.dist | number: '1.0-0' }} m</span>
        <span class="text-blue-600">{{ r.speed | number: '1.1-1' }} km/h</span>
        <span class="text-green-600">T {{ r.throttle * 100 | number: '1.0-0' }}%</span>
        <span class="text-red-600">B {{ r.brake * 100 | number: '1.0-0' }}%</span>
      } @else {
        <span class="text-zinc-400">Maus über die Charts bewegen</span>
      }
    </div>

    <!-- Eine ECharts-Instanz, zwei Grids: oben Speed, unten Pedale -->
    <div echarts [options]="options()" (chartInit)="onInit($event)" class="h-[28rem] w-full"></div>
  `,
})
export class LapTimesChart {
  data = input.required<Telemetry>();

  /** Gemeinsame Cursor-Position in Metern (null = Maus nicht über den Charts) */
  readonly cursorX = signal<number | null>(null);

  private readonly dist = computed(() => this.data().channels.distM);

  // ---------- Chart-Optionen ----------

  readonly options = computed<EChartsOption>(() => {
    const c = this.data().channels;
    const d = this.dist();
    const max = d.at(-1) ?? 0;
    const gridLine = { lineStyle: { color: css('--border', '#f4f4f5') } };

    /** [x, y]-Paare: x = Distanz in m */
    const pts = (ys: number[]) => ys.map((y, i) => [d[i], y]);

    const line = (
      name: string,
      ys: number[],
      gridIdx: number,
      color: string,
      width: number,
      areaOpacity?: number,
    ): LineSeriesOption => ({
      name,
      type: 'line',
      data: pts(ys),
      xAxisIndex: gridIdx,
      yAxisIndex: gridIdx,
      showSymbol: false,
      sampling: 'lttb', // ersetzt das Decimation-Plugin
      lineStyle: { width, color },
      itemStyle: { color },
      ...(areaOpacity != null ? { areaStyle: { color, opacity: areaOpacity } } : {}),
    });

    return {
      animation: false,
      grid: [
        { left: Y_AXIS_WIDTH, right: 16, top: 24, height: '46%' }, // Speed
        { left: Y_AXIS_WIDTH, right: 16, top: '58%', height: '16%' }, // Throttle
        { left: Y_AXIS_WIDTH, right: 16, top: '79%', bottom: 24 }, // Brake
      ], // Tooltip nur als Auslöser für die Cursor-Linie; die Werte stehen in der Zeile oben
      tooltip: { trigger: 'axis', showContent: false },
      // Cursor-Linie in beiden Grids synchron ("Lineal")
      axisPointer: {
        link: [{ xAxisIndex: 'all' }],
        lineStyle: { color: '#18181b', width: 1, type: [4, 3] },
        label: { show: false },
      },
      xAxis: [
        {
          type: 'value',
          gridIndex: 0,
          min: 0,
          max,
          axisLabel: { show: false },
          splitLine: gridLine,
        },
        {
          type: 'value',
          gridIndex: 1,
          min: 0,
          max,
          axisLabel: { show: false },
          splitLine: gridLine,
        },
        // unterste Chart → nur hier Meter-Skala
        { type: 'value', gridIndex: 2, min: 0, max, interval: 500, splitLine: gridLine },
      ],
      yAxis: [
        { type: 'value', gridIndex: 0, name: 'km/h', scale: true, splitLine: gridLine },
        { type: 'value', gridIndex: 1, min: 0, max: 1, interval: 0.5, splitLine: gridLine },
        { type: 'value', gridIndex: 2, min: 0, max: 1, interval: 0.5, splitLine: gridLine },
      ],
      series: [
        line('Speed', c.speedKmh, 0, '#2563eb', 1.5),
        line('Throttle', c.throttle, 1, '#16a34a', 1, 0.25),
        line('Brake', c.brake, 2, '#dc2626', 1, 0.35),
      ],
    };
  });

  // ---------- Cursor-Events ----------

  onInit(chart: ECharts) {
    // Cursor bewegt → x-Wert (Meter) ins Signal
    chart.on('updateAxisPointer', (e) => {
      const x = (e as AxisPointerEvent).axesInfo?.find((a) => a.axisDim === 'x')?.value;
      this.cursorX.set(x ?? null);
    });
    // Maus verlässt die Chart → Readout zurücksetzen
    chart.getZr().on('globalout', () => this.cursorX.set(null));
  }

  // ---------- Readout ----------

  /** Werte an der Cursor-Position aus den Rohdaten (binäre Suche über distM) */
  readonly readout = computed(() => {
    const x = this.cursorX();
    if (x == null) return null;

    const d = this.dist();
    let lo = 0;
    let hi = d.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (d[mid] < x) lo = mid + 1;
      else hi = mid;
    }

    const c = this.data().channels;
    return { dist: d[lo], speed: c.speedKmh[lo], throttle: c.throttle[lo], brake: c.brake[lo] };
  });
}
