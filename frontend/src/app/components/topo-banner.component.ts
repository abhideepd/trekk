import { Component, Input, computed } from '@angular/core';

interface ThemePalette {
  skyTop: string;
  skyBottom: string;
  sun: string;
  farRidge: string;
  midRidge: string;
  nearRidge: string;
  contour: string;
}

const PALETTES: Record<string, ThemePalette> = {
  ghats: {
    skyTop: '#0d2320',
    skyBottom: '#1c443c',
    sun: '#f2c166',
    farRidge: '#183832',
    midRidge: '#122c27',
    nearRidge: '#0b1e1b',
    contour: 'rgba(61, 214, 140, 0.2)',
  },
  garhwal: {
    skyTop: '#162135',
    skyBottom: '#3c3b52',
    sun: '#f4a261',
    farRidge: '#2d3a54',
    midRidge: '#1d293e',
    nearRidge: '#101826',
    contour: 'rgba(242, 162, 79, 0.22)',
  },
  himachal: {
    skyTop: '#112233',
    skyBottom: '#26465d',
    sun: '#90e0ef',
    farRidge: '#213a4f',
    midRidge: '#16293a',
    nearRidge: '#0d1924',
    contour: 'rgba(84, 198, 235, 0.22)',
  },
  everest: {
    skyTop: '#0c192c',
    skyBottom: '#1f3e60',
    sun: '#e0f2fe',
    farRidge: '#26476d',
    midRidge: '#19314d',
    nearRidge: '#0e1d30',
    contour: 'rgba(147, 215, 245, 0.24)',
  },
  andes: {
    skyTop: '#1e2721',
    skyBottom: '#3f4a33',
    sun: '#e9c46a',
    farRidge: '#2f3e2d',
    midRidge: '#222e22',
    nearRidge: '#131b15',
    contour: 'rgba(233, 196, 106, 0.22)',
  },
  kili: {
    skyTop: '#2b1a1c',
    skyBottom: '#5b2e28',
    sun: '#f7b267',
    farRidge: '#412525',
    midRidge: '#2c181a',
    nearRidge: '#180e10',
    contour: 'rgba(247, 178, 103, 0.24)',
  },
  alps: {
    skyTop: '#13202e',
    skyBottom: '#2f4861',
    sun: '#dbeafe',
    farRidge: '#294054',
    midRidge: '#1c2d3d',
    nearRidge: '#111c27',
    contour: 'rgba(186, 230, 253, 0.2)',
  },
};

@Component({
  selector: 'app-topo-banner',
  standalone: true,
  template: `
    <svg
      class="topo-svg"
      viewBox="0 0 640 280"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient [id]="gradId()" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" [attr.stop-color]="palette().skyTop" />
          <stop offset="100%" [attr.stop-color]="palette().skyBottom" />
        </linearGradient>
        <radialGradient [id]="glowId()" cx="72%" cy="28%" r="36%">
          <stop offset="0%" [attr.stop-color]="palette().sun" stop-opacity="0.45" />
          <stop offset="100%" [attr.stop-color]="palette().sun" stop-opacity="0" />
        </radialGradient>
      </defs>

      <rect width="640" height="280" [attr.fill]="'url(#' + gradId() + ')'" />
      <rect width="640" height="280" [attr.fill]="'url(#' + glowId() + ')'" />

      <!-- Subtle topographic contour arcs -->
      <path d="M-20 82 Q 160 28 340 76 T 680 54" fill="none" [attr.stroke]="palette().contour" stroke-width="1" />
      <path d="M-20 112 Q 180 56 360 104 T 680 86" fill="none" [attr.stroke]="palette().contour" stroke-width="1" />
      <circle cx="464" cy="78" r="22" [attr.fill]="palette().sun" fill-opacity="0.82" />

      <!-- Far range -->
      <path
        d="M0 205 L74 148 L138 172 L222 104 L290 156 L364 116 L438 158 L512 96 L592 146 L640 128 L640 280 L0 280 Z"
        [attr.fill]="palette().farRidge"
      />
      <!-- Snow / sunlit edge highlight -->
      <path
        d="M222 104 L244 128 L228 133 L218 122 L205 130 Z M512 96 L538 124 L518 126 L508 114 L495 125 Z M364 116 L383 136 L366 138 L352 130 Z"
        fill="#f0f8ff"
        fill-opacity="0.22"
      />

      <!-- Mid range -->
      <path
        d="M0 222 L92 162 L176 196 L278 136 L354 188 L452 144 L548 186 L640 150 L640 280 L0 280 Z"
        [attr.fill]="palette().midRidge"
      />

      <!-- Foreground ridge -->
      <path
        d="M0 242 L116 198 L210 226 L328 182 L442 224 L560 192 L640 218 L640 280 L0 280 Z"
        [attr.fill]="palette().nearRidge"
      />

      <!-- Trail line dotted overlay -->
      <path
        d="M42 252 Q 145 218 232 228 T 396 196 T 518 130"
        fill="none"
        [attr.stroke]="palette().sun"
        stroke-width="2"
        stroke-dasharray="5 6"
        stroke-linecap="round"
        opacity="0.72"
      />
      <circle cx="518" cy="130" r="4.2" [attr.fill]="palette().sun" />
      <circle cx="518" cy="130" r="9" fill="none" [attr.stroke]="palette().sun" stroke-opacity="0.45" stroke-width="1.5" />
    </svg>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }
    .topo-svg {
      display: block;
      width: 100%;
      height: 100%;
    }
  `],
})
export class TopoBannerComponent {
  @Input() variant = 'garhwal';
  @Input() seed = 'default';

  readonly palette = computed(() => PALETTES[this.variant] ?? PALETTES['garhwal']);
  readonly gradId = computed(() => `sky-${this.variant}-${this.seed.replace(/[^a-zA-Z0-9]/g, '')}`);
  readonly glowId = computed(() => `glow-${this.variant}-${this.seed.replace(/[^a-zA-Z0-9]/g, '')}`);
}

