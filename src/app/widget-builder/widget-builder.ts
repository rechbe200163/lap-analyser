import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { TelemtryService } from '@/data/telemtry.service';
import {
  CHANNEL_META,
  evaluateWidget,
  Expr,
  exprLabel,
  parseChannels,
  WidgetDef,
} from './widget-builder.eval';
import { WidgetChart } from '@/widget-chart/widget-chart';

@Component({
  imports: [CdkDrag, CdkDropList, WidgetChart],
  selector: 'app-widget-builder',
  styleUrl: './widget-builder.css',
  templateUrl: './widget-builder.html',
})
export class WidgetBuilder {
  private readonly telemetryService = inject(TelemtryService);

  lapChannels = computed(() => {
    const t = this.lapData.hasValue() ? this.lapData.value() : null;
    return t ? parseChannels(t.channels) : null;
  });

  channels = computed(() => {
    const keys = Object.keys(this.lapChannels() ?? CHANNEL_META);
    return keys
      .filter((k) => CHANNEL_META[k]?.role !== 'position') // x/z gehören auf die Karte
      .map((k) => ({
        key: k,
        label: CHANNEL_META[k]?.label ?? k,
        unit: CHANNEL_META[k]?.unit ?? '',
      }));
  });

  lapId = input<string | null>(null);

  // 2. Zustand als Signal
  widget = signal<WidgetDef>({
    version: 1,
    type: 'line',
    x: { channel: 'distM' },
    y: [{ channel: 'speedKmh' }],
  });

  lapData = resource({
    params: () => this.lapId() ?? undefined, // undefined = nichts laden
    loader: ({ params: id }) => this.telemetryService.getLapTelemetry(id),
  });

  chartData = computed(() => {
    const t = this.lapData.hasValue() ? this.lapData.value() : null;
    return evaluateWidget(this.widget(), t ? parseChannels(t.channels) : null);
  });

  setType(type: 'line' | 'scatter') {
    this.widget.update((w) => ({ ...w, type }));
  }

  xLabel = computed(() => {
    const x = this.widget().x;
    return x ? exprLabel(x) : '';
  });

  protected label = (e: Expr) => exprLabel(e);

  dropOnX(e: CdkDragDrop<unknown, unknown, string>) {
    const ch = e.item.data;
    this.widget.update((w) => ({ ...w, x: { channel: ch } }));
  }

  dropOnY(e: CdkDragDrop<unknown, unknown, string>) {
    const ch = e.item.data;
    this.widget.update((w) =>
      w.y.some((y) => 'channel' in y && y.channel === ch)
        ? w // nicht doppelt hinzufügen
        : { ...w, y: [...w.y, { channel: ch }] },
    );
  }

  clearX() {
    this.widget.update((w) => ({ ...w, x: null }));
  }

  removeY(i: number) {
    this.widget.update((w) => ({ ...w, y: w.y.filter((_, j) => j !== i) }));
  }
}
