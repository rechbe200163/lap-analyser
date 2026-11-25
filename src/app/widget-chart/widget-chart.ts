import { Component, computed, input } from '@angular/core';
import { NgxEchartsDirective } from 'ngx-echarts';
import type { EChartsOption, LineSeriesOption, ScatterSeriesOption } from 'echarts';
import { ChartData } from '@/widget-builder/widget-builder.eval';

const PALETTE = ['#2563eb', '#16a34a', '#dc2626', '#d97706', '#7c3aed', '#0891b2'];

@Component({
  selector: 'app-widget-chart',
  imports: [NgxEchartsDirective],
  template: `<div echarts [options]="options()" class="h-80 w-full"></div>`,
})
export class WidgetChart {
  data = input.required<ChartData>();
  type = input<'line' | 'scatter'>('line');
  xLabel = input('');

  readonly options = computed<EChartsOption>(() => {
    const isLine = this.type() === 'line';

    const series = this.data().series.map((s, i): LineSeriesOption | ScatterSeriesOption => {
      const color = PALETTE[i % PALETTE.length];
      const points = s.x.map((x, j) => [x, s.y[j]]);
      return isLine
        ? {
            type: 'line',
            name: s.label,
            data: points,
            showSymbol: false,
            sampling: 'lttb',
            lineStyle: { width: 1.5, color },
            itemStyle: { color },
          }
        : {
            type: 'scatter',
            name: s.label,
            data: points,
            symbolSize: 3,
            large: true,
            itemStyle: { color },
          };
    });

    return {
      animation: false,
      grid: { left: 52, right: 16, top: 32, bottom: 40 },
      legend: { top: 0 },
      tooltip: { trigger: isLine ? 'axis' : 'item' },
      xAxis: {
        type: 'value',
        name: this.xLabel(),
        nameLocation: 'middle',
        nameGap: 28,
        scale: true,
      },
      yAxis: { type: 'value', scale: true },
      series,
    };
  });
}
