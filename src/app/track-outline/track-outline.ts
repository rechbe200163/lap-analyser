// track-outline.ts
import { Component, computed, input } from '@angular/core';

export interface Point {
  x: number;
  y: number;
}

@Component({
  selector: 'app-track-outline',
  template: `
    <svg [attr.viewBox]="svg().viewBox" class="h-full w-full" preserveAspectRatio="xMidYMid meet">
      <path
        [attr.d]="svg().d"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linejoin="round"
        stroke-linecap="round"
        vector-effect="non-scaling-stroke"
      />
    </svg>
  `,
})
export class TrackOutline {
  readonly points = input.required<Point[]>();

  readonly path = computed(() => toSvgPath(this.points()));
  readonly svg = computed(() => toSvgPath(this.points()));
}

/** Skaliert beliebige Koordinaten in eine 100×100-Box (Seitenverhältnis bleibt) */
export function toSvgPath(points: Point[], padding = 4) {
  if (points.length < 2) return { d: '', viewBox: '0 0 0 0' };

  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const w = Math.max(...xs) - minX;
  const h = Math.max(...ys) - minY;

  const scale = 100 / Math.max(w, h);            // längere Seite = 100
  const d = points
    .map((p, i) => `${i ? 'L' : 'M'}${((p.x - minX) * scale + padding).toFixed(1)},${((p.y - minY) * scale + padding).toFixed(1)}`)
    .join(' ') + ' Z';

  return {
    d,
    viewBox: `0 0 ${(w * scale + padding * 2).toFixed(1)} ${(h * scale + padding * 2).toFixed(1)}`,
  };

}
