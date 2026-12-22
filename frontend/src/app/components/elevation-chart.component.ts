import { Component, Input, computed } from '@angular/core';

@Component({
  selector: 'app-elevation-chart',
  standalone: true,
  template: `
    <div class="chart-wrap">
      <div class="chart-header">
        <span class="chart-title">Elevation Profile</span>
        <span class="mono chart-range">{{ minAlt() }}m – {{ maxAlt() }}m peak</span>
      </div>
      <svg
        class="elev-svg"
        viewBox="0 0 600 180"
        role="img"
        [attr.aria-label]="'Elevation profile ranging from ' + minAlt() + ' meters to peak ' + maxAlt() + ' meters'"
      >
        <defs>
          <linearGradient id="elevFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#54c6eb" stop-opacity="0.38" />
            <stop offset="100%" stop-color="#54c6eb" stop-opacity="0.02" />
          </linearGradient>
        </defs>

        <!-- Horizontal grid lines -->
        @for (line of gridLines(); track line.y) {
          <line x1="46" [attr.y1]="line.y" x2="584" [attr.y2]="line.y" stroke="rgba(148,179,198,0.14)" stroke-dasharray="3 4" />
          <text x="40" [attr.y]="line.y + 4" text-anchor="end" fill="#7c93a3" font-size="10" font-family="JetBrains Mono, monospace">{{ line.label }}m</text>
        }

        <path [attr.d]="areaPath()" fill="url(#elevFill)" />
        <path [attr.d]="linePath()" fill="none" stroke="#54c6eb" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" />

        @for (pt of points(); track $index) {
          <circle
            [attr.cx]="pt.x"
            [attr.cy]="pt.y"
            [attr.r]="pt.isPeak ? 5.5 : 3"
            [attr.fill]="pt.isPeak ? '#f2a24f' : '#0b1116'"
            [attr.stroke]="pt.isPeak ? '#fef3c7' : '#54c6eb'"
            stroke-width="2"
          />
          @if (pt.isPeak) {
            <text
              [attr.x]="pt.x"
              [attr.y]="pt.y - 11"
              text-anchor="middle"
              fill="#f2a24f"
              font-size="10.5"
              font-weight="600"
              font-family="JetBrains Mono, monospace"
            >
              Peak {{ pt.val }}m
            </text>
          }
        }
      </svg>
    </div>
  `,
  styles: [`
    .chart-wrap {
      background: #0d161d;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 0.9rem 1rem 0.6rem;
    }
    .chart-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.45rem;
    }
    .chart-title {
      font-size: 0.78rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-secondary);
    }
    .chart-range {
      font-size: 0.76rem;
      color: var(--accent-glacier);
    }
    .elev-svg {
      display: block;
      width: 100%;
      height: auto;
    }
  `],
})
export class ElevationChartComponent {
  @Input() csv = '1000,1500,2000,1500,1000';

  readonly values = computed(() => {
    const parsed = this.csv
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && n > 0);
    return parsed.length >= 2 ? parsed : [1000, 1400, 1800, 1300, 1000];
  });

  readonly minAlt = computed(() => Math.min(...this.values()));
  readonly maxAlt = computed(() => Math.max(...this.values()));

  readonly gridLines = computed(() => {
    const min = this.minAlt();
    const max = this.maxAlt();
    const top = 26;
    const bottom = 156;
    return [0, 0.5, 1].map((t) => ({
      y: bottom - t * (bottom - top),
      label: Math.round(min + t * (max - min)),
    }));
  });

  readonly points = computed(() => {
    const vals = this.values();
    const min = this.minAlt();
    const max = this.maxAlt();
    const range = Math.max(100, max - min);
    const left = 52;
    const right = 576;
    const top = 26;
    const bottom = 156;
    let peakAssigned = false;

    return vals.map((val, i) => {
      const x = left + (i / (vals.length - 1)) * (right - left);
      const y = bottom - ((val - min) / range) * (bottom - top);
      const isPeak = val === max && !peakAssigned;
      if (isPeak) peakAssigned = true;
      return { x, y, val, isPeak };
    });
  });

  readonly linePath = computed(() =>
    this.points()
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ')
  );

  readonly areaPath = computed(() => {
    const pts = this.points();
    if (!pts.length) return '';
    return `${this.linePath()} L ${pts[pts.length - 1].x.toFixed(1)} 162 L ${pts[0].x.toFixed(1)} 162 Z`;
  });
}

