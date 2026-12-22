import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TrekkApiService } from './services/trekk-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="site-header">
      <div class="container header-inner">
        <a routerLink="/" class="brand" aria-label="Trekk Home">
          <svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="#16252f" stroke="rgba(61,214,140,0.45)" stroke-width="1"/>
            <path d="M5 23L12.5 11L17 17.5L20.5 13L27 23H5Z" fill="#3dd68c" fill-opacity="0.22" stroke="#3dd68c" stroke-width="2" stroke-linejoin="round"/>
            <path d="M12.5 11L14.5 14.2L12.5 15.6L10.6 14.1L12.5 11Z" fill="#edf3f7"/>
            <circle cx="22.5" cy="9.5" r="2.2" fill="#f2a24f"/>
          </svg>
          <span class="brand-word">TREKK</span>
          <span class="brand-sub hide-mobile">expedition network</span>
        </a>

        <nav class="primary-nav" aria-label="Primary navigation">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Discover</a>
          <a routerLink="/community" routerLinkActive="active">Community</a>
          <a routerLink="/library" routerLinkActive="active">Logbook</a>
          <a routerLink="/guide-os" routerLinkActive="active">Guide OS</a>
          <a routerLink="/trust" routerLinkActive="active">Trust &amp; Refunds</a>
        </nav>

        <a routerLink="/library" class="profile-chip" title="Open your verified summit logbook">
          <span class="profile-dot" aria-hidden="true"></span>
          <span class="profile-name hide-mobile">{{ api.currentProfile()?.displayName || 'Arjun Nair' }}</span>
          <span class="profile-tier mono">{{ api.currentProfile()?.maxVerifiedAltitudeM || 3850 }}m</span>
        </a>
      </div>
    </header>

    <main class="main-shell">
      <router-outlet />
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <div>
          <strong class="brand-word-sm">TREKK</strong>
          <span class="footer-copy"> — Built for hikers &amp; certified independent guides. Escrow-protected departures, open trail intelligence, zero-bribe Trust Scores.</span>
        </div>
        <div class="footer-links">
          <span class="mono footer-port">JAVA · ANGULAR · :2000</span>
          <a routerLink="/trust">24/7 SOS Protocol</a>
        </div>
      </div>
    </footer>

    @if (api.toast(); as t) {
      <div class="toast" [class.toast-error]="t.isError" role="status" aria-live="polite">
        {{ t.message }}
      </div>
    }
  `,
  styles: [`
    .site-header {
      position: sticky;
      inset-block-start: 0;
      z-index: 30;
      background: var(--bg-glass);
      backdrop-filter: blur(14px);
      border-block-end: 1px solid var(--border-subtle);
    }
    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      min-block-size: 64px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      flex-shrink: 0;
    }
    .brand-mark {
      width: 30px;
      height: 30px;
    }
    .brand-word {
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 1.08rem;
      letter-spacing: 0.08em;
    }
    .brand-sub {
      font-size: 0.7rem;
      color: var(--text-muted);
      border-inline-start: 1px solid var(--border-strong);
      padding-inline-start: 0.55rem;
      letter-spacing: 0.03em;
    }
    .primary-nav {
      display: flex;
      align-items: center;
      gap: 0.2rem;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .primary-nav::-webkit-scrollbar {
      display: none;
    }
    .primary-nav a {
      padding: 0.45rem 0.78rem;
      border-radius: var(--radius-sm);
      font-size: 0.87rem;
      font-weight: 500;
      color: var(--text-secondary);
      white-space: nowrap;
      transition: color 140ms ease, background-color 140ms ease;
    }
    .primary-nav a:hover {
      color: var(--text-primary);
      background: rgba(255, 255, 255, 0.05);
    }
    .primary-nav a.active {
      color: var(--accent-pine);
      background: var(--accent-pine-dim);
      font-weight: 600;
    }
    .profile-chip {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.34rem 0.7rem;
      background: var(--bg-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-pill);
      font-size: 0.8rem;
      flex-shrink: 0;
      transition: border-color 140ms ease;
    }
    .profile-chip:hover {
      border-color: var(--accent-pine);
    }
    .profile-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--accent-pine);
      box-shadow: 0 0 8px var(--accent-pine);
    }
    .profile-name {
      color: var(--text-primary);
      font-weight: 600;
    }
    .profile-tier {
      color: var(--accent-glacier);
      font-size: 0.74rem;
    }
    .main-shell {
      min-block-size: calc(100dvh - 140px);
      padding-block: 1.5rem 3.5rem;
    }
    .site-footer {
      border-block-start: 1px solid var(--border-subtle);
      padding-block: 1.4rem;
      color: var(--text-muted);
      font-size: 0.8rem;
    }
    .footer-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .brand-word-sm {
      color: var(--text-secondary);
      font-family: var(--font-display);
      letter-spacing: 0.08em;
    }
    .footer-links {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .footer-links a:hover {
      color: var(--accent-pine);
    }
    .footer-port {
      color: var(--text-muted);
      font-size: 0.72rem;
    }
  `],
})
export class AppComponent implements OnInit {
  readonly api = inject(TrekkApiService);

  ngOnInit(): void {
    this.api.getProfile().subscribe({ error: () => {} });
  }
}

