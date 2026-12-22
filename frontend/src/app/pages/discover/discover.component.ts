import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TopoBannerComponent } from '../../components/topo-banner.component';
import { PlatformStats, Trek } from '../../models/trekk.models';
import { TrekkApiService, formatCorridor, formatInr } from '../../services/trekk-api.service';

@Component({
  selector: 'app-discover',
  standalone: true,
  imports: [RouterLink, FormsModule, TopoBannerComponent],
  template: `
    <div class="container stack-lg">
      <!-- Featured Expedition Storefront Hero -->
      @if (heroTrek(); as hero) {
        <section class="hero surface-card">
          <div class="hero-art">
            <app-topo-banner [variant]="hero.themeVariant" [seed]="'hero-' + hero.slug" />
            <div class="hero-scrim"></div>
            <div class="hero-art-badges">
              <span class="badge badge-pine">Escrow Protected</span>
              <span class="badge badge-glacier mono">Trust {{ hero.operator.trustScore }}/100</span>
            </div>
          </div>

          <div class="hero-body">
            <div class="hero-eyebrow">
              <span class="badge badge-amber">Featured Expedition</span>
              <span class="mono hero-meta">{{ formatCorridor(hero.corridor) }} · {{ hero.maxAltitudeM }}m · {{ hero.durationDays }}D</span>
            </div>
            <h1>{{ hero.title }}</h1>
            <p class="hero-sub">{{ hero.summary }}</p>

            <div class="hero-stats">
              <div>
                <span class="stat-label">Lead Operator</span>
                <span class="stat-val">{{ hero.operator.name }}</span>
              </div>
              <div>
                <span class="stat-label">Permit Bundler</span>
                <span class="stat-val">{{ hero.permitAuthority }}</span>
              </div>
              <div>
                <span class="stat-label">Refund Guarantee</span>
                <span class="stat-val">{{ hero.refundPolicySummary }}</span>
              </div>
            </div>

            <div class="hero-actions">
              <div class="hero-price">
                <span class="price-amt mono">{{ formatInr(hero.basePriceInr) }}</span>
                <span class="price-note">+ {{ formatInr(hero.permitFeeInr) }} permit · zero hidden fees</span>
              </div>
              <div class="hero-btns">
                <a [routerLink]="['/trek', hero.slug]" class="btn btn-primary">Inspect &amp; Book</a>
                <button type="button" class="btn btn-secondary" (click)="cycleFeatured()">Next Spotlight →</button>
              </div>
            </div>
          </div>
        </section>
      }

      <!-- Live Platform Trust Telemetry Strip -->
      @if (stats(); as s) {
        <section class="kpi-grid" aria-label="Platform trust metrics">
          <div class="kpi-card">
            <div class="kpi-label">Verified Expeditions</div>
            <div class="kpi-value">{{ s.totalTreks }}</div>
            <div class="kpi-sub">India corridors + global classics</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Avg Trust Score</div>
            <div class="kpi-value pine">{{ s.avgTrustScore }}<span class="kpi-unit">/100</span></div>
            <div class="kpi-sub">Audited certs, O₂ &amp; safety ratios</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Indie Certified Guides</div>
            <div class="kpi-value amber">{{ s.indieGuides }}/{{ s.verifiedOperators }}</div>
            <div class="kpi-sub">Equal visibility to big agencies</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Funds in Escrow</div>
            <div class="kpi-value glacier">{{ formatInr(s.escrowProtectedInr) }}</div>
            <div class="kpi-sub">Released only after safe return</div>
          </div>
        </section>
      }

      <!-- Filter & Search Bar -->
      <section class="filter-panel surface-card">
        <div class="corridor-tabs" role="tablist" aria-label="Filter by corridor">
          @for (tab of corridorTabs; track tab.value) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="selectedCorridor() === tab.value"
              class="tab-pill"
              [class.active]="selectedCorridor() === tab.value"
              (click)="setCorridor(tab.value)"
            >
              {{ tab.label }}
            </button>
          }
        </div>

        <search class="search-controls">
          <label for="trek-search" class="sr-only">Search expeditions, regions, or guides</label>
          <input
            id="trek-search"
            type="search"
            class="input search-input"
            placeholder="Search trek, ridge, permit, or guide…"
            [ngModel]="query()"
            (ngModelChange)="onQueryChange($event)"
          />

          <label for="difficulty-select" class="sr-only">Filter by difficulty</label>
          <select
            id="difficulty-select"
            class="select diff-select"
            [ngModel]="selectedDifficulty()"
            (ngModelChange)="setDifficulty($event)"
          >
            <option value="ALL">All Difficulties</option>
            <option value="MODERATE">Moderate</option>
            <option value="CHALLENGING">Challenging</option>
            <option value="EXPEDITION">Expedition</option>
          </select>

          <label class="toggle-chip">
            <input
              type="checkbox"
              [ngModel]="indieOnly()"
              (ngModelChange)="setIndieOnly($event)"
            />
            <span>Indie Guides Only</span>
          </label>
        </search>
      </section>

      <!-- Expedition Catalog Grid -->
      <section aria-labelledby="catalog-heading">
        <div class="section-head">
          <div>
            <h2 id="catalog-heading">Expedition Storefront</h2>
            <p class="section-sub">{{ treks().length }} vetted routes · altitude unlock progression active for your logbook ({{ userAlt() }}m verified)</p>
          </div>
          <a routerLink="/guide-os" class="btn btn-ghost btn-sm">Operate a route? Open Guide OS →</a>
        </div>

        @if (loading()) {
          <div class="empty-state">Loading live expedition catalog…</div>
        } @else if (treks().length === 0) {
          <div class="empty-state">
            <p>No expeditions match your current filters.</p>
            <button type="button" class="btn btn-secondary btn-sm" style="margin-top:0.8rem" (click)="resetFilters()">Reset Filters</button>
          </div>
        } @else {
          <div class="card-grid">
            @for (trek of treks(); track trek.id) {
              <article class="trek-card surface-card" [class.locked-card]="isLocked(trek)">
                <a [routerLink]="['/trek', trek.slug]" class="card-media">
                  <app-topo-banner [variant]="trek.themeVariant" [seed]="trek.slug" />
                  <div class="card-badges">
                    <span class="badge" [class.badge-pine]="trek.operator.indieGuide" [class.badge-neutral]="!trek.operator.indieGuide">
                      {{ trek.operator.indieGuide ? 'Indie Certified' : 'Collective' }}
                    </span>
                    <span class="badge badge-glacier mono">Trust {{ trek.operator.trustScore }}</span>
                  </div>
                  @if (isLocked(trek)) {
                    <div class="lock-ribbon">
                      <span class="badge badge-amber">Unlocks at {{ trek.requiredTierM }}m</span>
                    </div>
                  }
                  <div class="card-alt mono">{{ trek.maxAltitudeM }}m</div>
                </a>

                <div class="card-body">
                  <div class="card-top-meta">
                    <span class="corridor-label">{{ formatCorridor(trek.corridor) }} · {{ trek.difficulty }}</span>
                    <span class="rating mono">★ {{ trek.rating.toFixed(1) }}</span>
                  </div>

                  <h3><a [routerLink]="['/trek', trek.slug]">{{ trek.title }}</a></h3>
                  <p class="card-subtitle">{{ trek.subtitle }}</p>

                  <div class="spec-row mono">
                    <span>{{ trek.durationDays }}D</span>
                    <span>{{ trek.distanceKm }} km</span>
                    <span>+{{ trek.elevationGainM }}m</span>
                    <span>Ratio {{ trek.operator.guideRatio }}</span>
                  </div>

                  <div class="card-operator">
                    <span class="op-name">{{ trek.operator.name }}</span>
                    <span class="permit-pill">Permit Bundled</span>
                  </div>

                  <div class="card-footer">
                    <div>
                      <span class="card-price mono">{{ formatInr(trek.basePriceInr) }}</span>
                      <span class="card-permit">+ {{ formatInr(trek.permitFeeInr) }} permit</span>
                    </div>
                    <a [routerLink]="['/trek', trek.slug]" class="btn btn-secondary btn-sm">
                      {{ isLocked(trek) ? 'View Gate' : 'Explore' }}
                    </a>
                  </div>
                </div>
              </article>
            }
          </div>
        }
      </section>
    </div>
  `,
  styles: [`
    .stack-lg {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .hero {
      display: grid;
      grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr);
      overflow: clip;
    }
    .hero-art {
      position: relative;
      min-block-size: 310px;
    }
    .hero-scrim {
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, transparent 58%, var(--bg-surface) 100%);
      pointer-events: none;
    }
    .hero-art-badges {
      position: absolute;
      inset-block-start: 1rem;
      inset-inline-start: 1rem;
      display: flex;
      gap: 0.45rem;
      flex-wrap: wrap;
    }
    .hero-body {
      padding: clamp(1.25rem, 3vw, 2rem);
      display: flex;
      flex-direction: column;
      gap: 0.9rem;
      justify-content: center;
    }
    .hero-eyebrow {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      flex-wrap: wrap;
    }
    .hero-meta {
      color: var(--text-secondary);
      font-size: 0.8rem;
    }
    .hero h1 {
      font-size: clamp(1.55rem, 2.8vw, 2.25rem);
    }
    .hero-sub {
      color: var(--text-secondary);
      font-size: 0.93rem;
      line-height: 1.55;
    }
    .hero-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 0.75rem;
      padding: 0.85rem;
      background: rgba(11, 17, 22, 0.55);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
    }
    .stat-label {
      display: block;
      font-size: 0.69rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      font-weight: 600;
    }
    .stat-val {
      display: block;
      font-size: 0.81rem;
      color: var(--text-primary);
      font-weight: 500;
      margin-top: 0.16rem;
    }
    .hero-actions {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
      margin-top: 0.25rem;
    }
    .hero-price {
      display: flex;
      flex-direction: column;
    }
    .price-amt {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--accent-pine);
    }
    .price-note {
      font-size: 0.76rem;
      color: var(--text-muted);
    }
    .hero-btns {
      display: flex;
      gap: 0.6rem;
      flex-wrap: wrap;
    }

    .kpi-value.pine { color: var(--accent-pine); }
    .kpi-value.amber { color: var(--accent-amber); }
    .kpi-value.glacier { color: var(--accent-glacier); }
    .kpi-unit { font-size: 0.9rem; color: var(--text-muted); font-weight: 500; }

    .filter-panel {
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.9rem;
    }
    .corridor-tabs {
      display: flex;
      gap: 0.45rem;
      flex-wrap: wrap;
    }
    .tab-pill {
      padding: 0.44rem 0.9rem;
      border-radius: var(--radius-pill);
      border: 1px solid var(--border-subtle);
      background: var(--bg-elevated);
      color: var(--text-secondary);
      font-size: 0.82rem;
      font-weight: 600;
      transition: all 140ms ease;
    }
    .tab-pill:hover {
      border-color: var(--border-strong);
      color: var(--text-primary);
    }
    .tab-pill.active {
      background: var(--accent-pine-dim);
      border-color: rgba(61, 214, 140, 0.45);
      color: var(--accent-pine);
    }
    .search-controls {
      display: flex;
      gap: 0.7rem;
      flex-wrap: wrap;
      align-items: center;
    }
    .search-input {
      flex: 1 1 240px;
    }
    .diff-select {
      width: auto;
      min-width: 165px;
    }
    .toggle-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.54rem 0.85rem;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: #0c141a;
      font-size: 0.85rem;
      font-weight: 500;
      color: var(--text-primary);
      cursor: pointer;
    }
    .toggle-chip input {
      accent-color: var(--accent-pine);
      width: 15px;
      height: 15px;
    }

    .section-head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 1rem;
    }
    .section-sub {
      color: var(--text-secondary);
      font-size: 0.86rem;
      margin-top: 0.25rem;
    }

    .trek-card {
      display: flex;
      flex-direction: column;
      overflow: clip;
      transition: transform 150ms ease, border-color 150ms ease;
    }
    .trek-card:hover {
      transform: translateY(-2px);
      border-color: var(--border-strong);
    }
    .trek-card.locked-card {
      border-color: rgba(242, 162, 79, 0.28);
    }
    .card-media {
      position: relative;
      display: block;
      aspect-ratio: 16 / 8.5;
      overflow: clip;
    }
    .card-badges {
      position: absolute;
      inset-block-start: 0.65rem;
      inset-inline-start: 0.65rem;
      display: flex;
      gap: 0.35rem;
      flex-wrap: wrap;
    }
    .lock-ribbon {
      position: absolute;
      inset-block-end: 0.65rem;
      inset-inline-start: 0.65rem;
    }
    .card-alt {
      position: absolute;
      inset-block-end: 0.65rem;
      inset-inline-end: 0.65rem;
      background: rgba(11, 17, 22, 0.82);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      padding: 0.16rem 0.45rem;
      font-size: 0.72rem;
      color: var(--text-primary);
    }
    .card-body {
      padding: 1rem 1.1rem 1.1rem;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      flex: 1;
    }
    .card-top-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.74rem;
    }
    .corridor-label {
      color: var(--text-muted);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .rating {
      color: var(--accent-amber);
      font-weight: 600;
    }
    .card-body h3 {
      font-size: 1.08rem;
    }
    .card-subtitle {
      color: var(--text-secondary);
      font-size: 0.84rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      line-clamp: 2;
      overflow: clip;
    }
    .spec-row {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
      font-size: 0.76rem;
      color: var(--accent-glacier);
      padding-block: 0.45rem;
      border-block: 1px solid var(--border-subtle);
    }
    .card-operator {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      font-size: 0.78rem;
    }
    .op-name {
      color: var(--text-secondary);
      overflow: clip;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .permit-pill {
      color: var(--accent-pine);
      font-weight: 600;
      font-size: 0.72rem;
      white-space: nowrap;
    }
    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      margin-top: auto;
      padding-top: 0.25rem;
    }
    .card-price {
      display: block;
      font-weight: 700;
      font-size: 1.04rem;
      color: var(--text-primary);
    }
    .card-permit {
      display: block;
      font-size: 0.72rem;
      color: var(--text-muted);
    }

    @media (max-width: 880px) {
      .hero {
        grid-template-columns: 1fr;
      }
      .hero-scrim {
        background: linear-gradient(180deg, transparent 55%, var(--bg-surface) 100%);
      }
    }
  `],
})
export class DiscoverComponent implements OnInit {
  private readonly api = inject(TrekkApiService);
  readonly formatInr = formatInr;
  readonly formatCorridor = formatCorridor;

  readonly corridorTabs = [
    { label: 'All Corridors', value: 'ALL' },
    { label: 'Western Ghats', value: 'WESTERN_GHATS' },
    { label: 'Uttarakhand', value: 'UTTARAKHAND' },
    { label: 'Himachal', value: 'HIMACHAL' },
    { label: 'International', value: 'INTERNATIONAL' },
  ];

  readonly allFeatured = signal<Trek[]>([]);
  readonly heroIndex = signal(0);
  readonly treks = signal<Trek[]>([]);
  readonly stats = signal<PlatformStats | null>(null);
  readonly loading = signal(true);

  readonly selectedCorridor = signal('ALL');
  readonly selectedDifficulty = signal('ALL');
  readonly indieOnly = signal(false);
  readonly query = signal('');

  readonly userAlt = computed(() => this.api.currentProfile()?.maxVerifiedAltitudeM ?? 3850);
  readonly heroTrek = computed(() => {
    const list = this.allFeatured();
    if (!list.length) return null;
    return list[this.heroIndex() % list.length];
  });

  private searchDebounce?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.api.getStats().subscribe({ next: (s) => this.stats.set(s), error: () => {} });
    this.loadTreks(true);
  }

  loadTreks(captureFeatured = false): void {
    this.loading.set(true);
    this.api
      .getTreks({
        corridor: this.selectedCorridor(),
        difficulty: this.selectedDifficulty(),
        indieOnly: this.indieOnly(),
        q: this.query(),
      })
      .subscribe({
        next: (rows) => {
          this.treks.set(rows);
          if (captureFeatured) {
            const featured = rows.filter((t) => t.featured);
            this.allFeatured.set(featured.length ? featured : rows.slice(0, 3));
          }
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.api.showToast('Failed to load expeditions from backend.', true);
        },
      });
  }

  cycleFeatured(): void {
    this.heroIndex.update((i) => i + 1);
  }

  setCorridor(value: string): void {
    this.selectedCorridor.set(value);
    this.loadTreks();
  }

  setDifficulty(value: string): void {
    this.selectedDifficulty.set(value);
    this.loadTreks();
  }

  setIndieOnly(val: boolean): void {
    this.indieOnly.set(val);
    this.loadTreks();
  }

  onQueryChange(val: string): void {
    this.query.set(val);
    if (this.searchDebounce) clearTimeout(this.searchDebounce);
    this.searchDebounce = setTimeout(() => this.loadTreks(), 180);
  }

  resetFilters(): void {
    this.selectedCorridor.set('ALL');
    this.selectedDifficulty.set('ALL');
    this.indieOnly.set(false);
    this.query.set('');
    this.loadTreks();
  }

  isLocked(trek: Trek): boolean {
    return trek.requiredTierM > this.userAlt();
  }
}

