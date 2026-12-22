import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { GearReview, GpxRoute, TrailReport, Trek } from '../../models/trekk.models';
import { TrekkApiService } from '../../services/trekk-api.service';

@Component({
  selector: 'app-community',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="container stack-lg">
      <header class="page-head">
        <div>
          <span class="badge badge-glacier">Steam Community &amp; Workshop</span>
          <h1>Trail Intelligence &amp; GPX Workshop</h1>
          <p class="page-sub">Crowdsourced, timestamped trail hazards, offline-verified GPX variants, and gear reviews tied to completed summits.</p>
        </div>
        <div class="tab-bar" role="tablist" aria-label="Community sections">
          <button type="button" role="tab" [attr.aria-selected]="tab() === 'reports'" [class.active]="tab() === 'reports'" (click)="tab.set('reports')">
            Trail Reports ({{ reports().length }})
          </button>
          <button type="button" role="tab" [attr.aria-selected]="tab() === 'gpx'" [class.active]="tab() === 'gpx'" (click)="tab.set('gpx')">
            GPX Workshop ({{ gpxRoutes().length }})
          </button>
          <button type="button" role="tab" [attr.aria-selected]="tab() === 'gear'" [class.active]="tab() === 'gear'" (click)="tab.set('gear')">
            Gear Reviews ({{ gearReviews().length }})
          </button>
        </div>
      </header>

      <!-- TAB 1: LIVE TRAIL REPORTS -->
      @if (tab() === 'reports') {
        <div class="split-layout">
          <section class="feed-col">
            @for (rep of reports(); track rep.id) {
              <article class="surface-card feed-card">
                <div class="feed-head">
                  <div class="feed-badges">
                    <span class="badge" [class.badge-danger]="rep.severity === 'CRITICAL'" [class.badge-amber]="rep.severity === 'CAUTION'" [class.badge-pine]="rep.severity === 'ALL_CLEAR'" [class.badge-glacier]="rep.severity === 'INFO'">
                      {{ rep.severity }}
                    </span>
                    <span class="badge badge-neutral">{{ rep.category }}</span>
                    <span class="mono km-tag">{{ rep.kmMarker }}</span>
                  </div>
                  <button type="button" class="btn btn-secondary btn-sm mono" (click)="upvote(rep)">
                    ▲ Verify ({{ rep.upvotes }})
                  </button>
                </div>
                <h3>
                  <a [routerLink]="['/trek', rep.trekSlug]" class="trek-link">{{ rep.trekTitle }}</a>
                </h3>
                <p class="body-text">{{ rep.summary }}</p>
                <div class="feed-foot">
                  <span>
                    {{ rep.authorName }}
                    @if (rep.verifiedHiker) {
                      <span class="verified-tag">✓ Verified Summit</span>
                    }
                  </span>
                  <span class="mono">{{ formatTime(rep.reportedAt) }}</span>
                </div>
              </article>
            }
          </section>

          <aside class="surface-card composer-card">
            <h2>Post Live Trail Report</h2>
            <p class="muted-note">Help fellow hikers spot dry springs, snow lines, washed-out bridges, or permit delays before they reach the trailhead.</p>
            <form class="form-stack" (ngSubmit)="submitReport()">
              <div class="field">
                <label for="rep-trek">Trek Corridor</label>
                <select id="rep-trek" class="select" name="trekId" [(ngModel)]="reportForm.trekId" required>
                  @for (t of treks(); track t.id) {
                    <option [ngValue]="t.id">{{ t.title }}</option>
                  }
                </select>
              </div>
              <div class="form-row">
                <div class="field">
                  <label for="rep-cat">Category</label>
                  <select id="rep-cat" class="select" name="category" [(ngModel)]="reportForm.category">
                    <option value="WATER_SOURCE">Water Source</option>
                    <option value="TRAIL_DAMAGE">Trail Damage</option>
                    <option value="SNOW_LINE">Snow Line</option>
                    <option value="WEATHER">Weather</option>
                    <option value="PERMIT_CHECK">Permit Check</option>
                    <option value="ALL_CLEAR">All Clear</option>
                  </select>
                </div>
                <div class="field">
                  <label for="rep-sev">Severity</label>
                  <select id="rep-sev" class="select" name="severity" [(ngModel)]="reportForm.severity">
                    <option value="INFO">Info</option>
                    <option value="CAUTION">Caution</option>
                    <option value="CRITICAL">Critical</option>
                    <option value="ALL_CLEAR">All Clear</option>
                  </select>
                </div>
              </div>
              <div class="form-row">
                <div class="field">
                  <label for="rep-km">KM Marker</label>
                  <input id="rep-km" class="input mono" name="kmMarker" placeholder="km 6.2" [(ngModel)]="reportForm.kmMarker" required />
                </div>
                <div class="field">
                  <label for="rep-author">Your Name</label>
                  <input id="rep-author" class="input" name="authorName" [(ngModel)]="reportForm.authorName" required />
                </div>
              </div>
              <div class="field">
                <label for="rep-summary">Condition Details</label>
                <textarea id="rep-summary" class="textarea" name="summary" placeholder="Describe exact trail condition, landmarks, or time window…" [(ngModel)]="reportForm.summary" required></textarea>
              </div>
              <button type="submit" class="btn btn-primary">Publish Condition Report</button>
            </form>
          </aside>
        </div>
      }

      <!-- TAB 2: GPX WORKSHOP -->
      @if (tab() === 'gpx') {
        <div class="split-layout">
          <section class="feed-col">
            @for (g of gpxRoutes(); track g.id) {
              <article class="surface-card feed-card">
                <div class="feed-head">
                  <span class="badge badge-pine">{{ g.gpxTag }}</span>
                  <span class="mono amber-txt">★ {{ g.rating.toFixed(1) }}</span>
                </div>
                <h3>{{ g.title }}</h3>
                <p class="muted-note">Base route: {{ g.trekTitle }} · by {{ g.authorName }}</p>
                <p class="body-text">{{ g.notes }}</p>
                <div class="gpx-foot">
                  <div class="spec-inline mono">
                    <span>{{ g.distanceKm }} km</span>
                    <span>+{{ g.elevationGainM }}m</span>
                    <span>{{ g.downloads }} downloads</span>
                  </div>
                  <button type="button" class="btn btn-primary btn-sm" (click)="downloadGpx(g)">
                    ↓ Offline GPX
                  </button>
                </div>
              </article>
            }
          </section>

          <aside class="surface-card composer-card">
            <h2>Upload Workshop Route</h2>
            <p class="muted-note">Share clean alternate lines, water-waypoint GPX packs, or storm detour variants for the community.</p>
            <form class="form-stack" (ngSubmit)="submitGpx()">
              <div class="field">
                <label for="gpx-trek">Base Trek</label>
                <select id="gpx-trek" class="select" name="gpxTrekId" [(ngModel)]="gpxForm.trekId" required>
                  @for (t of treks(); track t.id) {
                    <option [ngValue]="t.id">{{ t.title }}</option>
                  }
                </select>
              </div>
              <div class="field">
                <label for="gpx-title">Route Variant Title</label>
                <input id="gpx-title" class="input" name="gpxTitle" placeholder="e.g. Zero-Crowd Ridge Bypass" [(ngModel)]="gpxForm.title" required />
              </div>
              <div class="form-row">
                <div class="field">
                  <label for="gpx-km">Distance (km)</label>
                  <input id="gpx-km" type="number" step="0.1" class="input mono" name="gpxKm" [(ngModel)]="gpxForm.distanceKm" required />
                </div>
                <div class="field">
                  <label for="gpx-gain">Gain (m)</label>
                  <input id="gpx-gain" type="number" class="input mono" name="gpxGain" [(ngModel)]="gpxForm.elevationGainM" required />
                </div>
              </div>
              <div class="form-row">
                <div class="field">
                  <label for="gpx-tag">Tag</label>
                  <select id="gpx-tag" class="select" name="gpxTag" [(ngModel)]="gpxForm.gpxTag">
                    <option value="OFFLINE_VERIFIED">Offline Verified</option>
                    <option value="WINTER_LINE">Winter Line</option>
                    <option value="ALTERNATE_CAMP">Alternate Camp</option>
                    <option value="FASTPACK">Fastpack</option>
                  </select>
                </div>
                <div class="field">
                  <label for="gpx-author">Contributor</label>
                  <input id="gpx-author" class="input" name="gpxAuthor" [(ngModel)]="gpxForm.authorName" required />
                </div>
              </div>
              <div class="field">
                <label for="gpx-notes">Waypoint Notes</label>
                <textarea id="gpx-notes" class="textarea" name="gpxNotes" placeholder="Water stops, safe camp shelves, or avalanche bypass cues…" [(ngModel)]="gpxForm.notes" required></textarea>
              </div>
              <button type="submit" class="btn btn-primary">Publish to Workshop</button>
            </form>
          </aside>
        </div>
      }

      <!-- TAB 3: GEAR REVIEWS -->
      @if (tab() === 'gear') {
        <div class="split-layout">
          <section class="feed-col">
            @for (gr of gearReviews(); track gr.id) {
              <article class="surface-card feed-card">
                <div class="feed-head">
                  <div class="feed-badges">
                    <span class="badge badge-neutral">{{ gr.category }}</span>
                    @if (gr.verifiedCompletion) {
                      <span class="badge badge-pine">✓ Verified Trek Completion</span>
                    } @else {
                      <span class="badge badge-amber">Community Entry</span>
                    }
                  </div>
                  <span class="mono amber-txt">{{ '★'.repeat(gr.rating) }}</span>
                </div>
                <h3>{{ gr.gearName }}</h3>
                <p class="muted-note">Tested on {{ gr.trekTitle }} · {{ gr.conditionsTested }}</p>
                <p class="body-text">{{ gr.verdict }}</p>
                <div class="feed-foot">
                  <span>Reviewed by {{ gr.authorName }}</span>
                </div>
              </article>
            }
          </section>

          <aside class="surface-card composer-card">
            <h2>Log Gear Field Review</h2>
            <p class="muted-note">Reviews automatically earn the Verified Completion badge if you finished that trek via Trekk.</p>
            <form class="form-stack" (ngSubmit)="submitGear()">
              <div class="field">
                <label for="gear-trek">Trek Tested On</label>
                <select id="gear-trek" class="select" name="gearTrekId" [(ngModel)]="gearForm.trekId" required>
                  @for (t of treks(); track t.id) {
                    <option [ngValue]="t.id">{{ t.title }}</option>
                  }
                </select>
              </div>
              <div class="field">
                <label for="gear-name">Gear Item</label>
                <input id="gear-name" class="input" name="gearName" placeholder="e.g. Black Diamond Spot 400" [(ngModel)]="gearForm.gearName" required />
              </div>
              <div class="form-row">
                <div class="field">
                  <label for="gear-cat">Category</label>
                  <select id="gear-cat" class="select" name="gearCat" [(ngModel)]="gearForm.category">
                    <option value="FOOTWEAR">Footwear</option>
                    <option value="LAYERS">Layers</option>
                    <option value="SHELTER">Shelter</option>
                    <option value="NAVIGATION">Navigation</option>
                    <option value="SAFETY">Safety</option>
                  </select>
                </div>
                <div class="field">
                  <label for="gear-rating">Rating (1–5)</label>
                  <input id="gear-rating" type="number" min="1" max="5" class="input mono" name="gearRating" [(ngModel)]="gearForm.rating" required />
                </div>
              </div>
              <div class="field">
                <label for="gear-cond">Conditions Tested</label>
                <input id="gear-cond" class="input" name="gearCond" placeholder="-4°C windy ridge, wet slate…" [(ngModel)]="gearForm.conditionsTested" required />
              </div>
              <div class="field">
                <label for="gear-verdict">Honest Verdict</label>
                <textarea id="gear-verdict" class="textarea" name="gearVerdict" [(ngModel)]="gearForm.verdict" required></textarea>
              </div>
              <button type="submit" class="btn btn-primary">Post Field Review</button>
            </form>
          </aside>
        </div>
      }
    </div>
  `,
  styles: [`
    .stack-lg { display: flex; flex-direction: column; gap: 1.35rem; }
    .page-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1.2rem;
      flex-wrap: wrap;
    }
    .page-head h1 { font-size: clamp(1.6rem, 2.8vw, 2.2rem); margin-top: 0.45rem; }
    .page-sub { color: var(--text-secondary); font-size: 0.92rem; margin-top: 0.35rem; max-width: 64ch; }

    .tab-bar {
      display: flex;
      gap: 0.35rem;
      background: var(--bg-surface);
      padding: 0.3rem;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-subtle);
      flex-wrap: wrap;
    }
    .tab-bar button {
      border: 0;
      background: transparent;
      color: var(--text-secondary);
      padding: 0.48rem 0.9rem;
      border-radius: var(--radius-sm);
      font-size: 0.84rem;
      font-weight: 600;
    }
    .tab-bar button.active {
      background: var(--accent-pine-dim);
      color: var(--accent-pine);
    }

    .split-layout {
      display: grid;
      grid-template-columns: minmax(0, 1.4fr) minmax(0, 0.95fr);
      gap: 1.25rem;
      align-items: start;
    }
    .feed-col { display: flex; flex-direction: column; gap: 0.95rem; }
    .feed-card {
      padding: 1.15rem;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }
    .feed-head, .feed-foot, .gpx-foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.65rem;
      flex-wrap: wrap;
    }
    .feed-badges { display: flex; gap: 0.4rem; flex-wrap: wrap; align-items: center; }
    .km-tag { font-size: 0.78rem; color: var(--accent-glacier); }
    .trek-link:hover { color: var(--accent-pine); }
    .body-text { color: var(--text-secondary); font-size: 0.9rem; line-height: 1.5; }
    .muted-note { color: var(--text-muted); font-size: 0.8rem; }
    .feed-foot { font-size: 0.78rem; color: var(--text-muted); border-block-start: 1px solid var(--border-subtle); padding-top: 0.55rem; }
    .verified-tag { color: var(--accent-pine); font-weight: 600; margin-inline-start: 0.35rem; }
    .amber-txt { color: var(--accent-amber); font-weight: 600; font-size: 0.88rem; }
    .spec-inline { display: flex; gap: 0.85rem; font-size: 0.78rem; color: var(--accent-glacier); }

    .composer-card {
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      position: sticky;
      inset-block-start: 82px;
    }
    .form-stack { display: flex; flex-direction: column; gap: 0.8rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.7rem; }

    @media (max-width: 920px) {
      .split-layout { grid-template-columns: 1fr; }
      .composer-card { position: static; }
    }
  `],
})
export class CommunityComponent implements OnInit {
  private readonly api = inject(TrekkApiService);

  readonly tab = signal<'reports' | 'gpx' | 'gear'>('reports');
  readonly treks = signal<Trek[]>([]);
  readonly reports = signal<TrailReport[]>([]);
  readonly gpxRoutes = signal<GpxRoute[]>([]);
  readonly gearReviews = signal<GearReview[]>([]);

  reportForm = {
    trekId: 1,
    authorName: 'Arjun Nair',
    category: 'WATER_SOURCE',
    severity: 'CAUTION',
    kmMarker: 'km 5.0',
    summary: '',
  };

  gpxForm = {
    trekId: 1,
    title: '',
    authorName: 'Arjun Nair',
    distanceKm: 18.0,
    elevationGainM: 1200,
    gpxTag: 'OFFLINE_VERIFIED',
    notes: '',
  };

  gearForm = {
    trekId: 1,
    authorName: 'Arjun Nair',
    gearName: '',
    category: 'LAYERS',
    rating: 5,
    conditionsTested: '',
    verdict: '',
  };

  ngOnInit(): void {
    this.api.getTreks().subscribe((list) => {
      this.treks.set(list);
      if (list.length) {
        this.reportForm.trekId = list[0].id;
        this.gpxForm.trekId = list[0].id;
        this.gearForm.trekId = list[0].id;
      }
    });
    this.refreshAll();
  }

  refreshAll(): void {
    this.api.getReports().subscribe((r) => this.reports.set(r));
    this.api.getGpxRoutes().subscribe((g) => this.gpxRoutes.set(g));
    this.api.getGearReviews().subscribe((gr) => this.gearReviews.set(gr));
  }

  upvote(rep: TrailReport): void {
    this.api.upvoteReport(rep.id).subscribe((updated) => {
      this.reports.update((rows) => rows.map((r) => (r.id === updated.id ? updated : r)));
      this.api.showToast('Verified trail condition report.');
    });
  }

  submitReport(): void {
    if (!this.reportForm.summary.trim()) return;
    this.api.createReport({ ...this.reportForm }).subscribe({
      next: (r) => {
        this.reports.update((rows) => [r, ...rows]);
        this.reportForm.summary = '';
        this.api.showToast('Live trail condition report published!');
      },
      error: () => this.api.showToast('Could not publish trail report.', true),
    });
  }

  downloadGpx(g: GpxRoute): void {
    this.api.downloadGpx(g.id).subscribe((updated) => {
      this.gpxRoutes.update((rows) => rows.map((r) => (r.id === updated.id ? updated : r)));
      this.api.showToast(`Offline GPX pack queued: ${g.title}`);
    });
  }

  submitGpx(): void {
    if (!this.gpxForm.title.trim() || !this.gpxForm.notes.trim()) return;
    this.api.createGpxRoute({ ...this.gpxForm }).subscribe({
      next: (g) => {
        this.gpxRoutes.update((rows) => [g, ...rows]);
        this.gpxForm.title = '';
        this.gpxForm.notes = '';
        this.api.showToast('GPX route published to Community Workshop!');
      },
      error: () => this.api.showToast('Could not publish GPX route.', true),
    });
  }

  submitGear(): void {
    if (!this.gearForm.gearName.trim() || !this.gearForm.verdict.trim()) return;
    this.api.createGearReview({ ...this.gearForm }).subscribe({
      next: (gr) => {
        this.gearReviews.update((rows) => [gr, ...rows]);
        this.gearForm.gearName = '';
        this.gearForm.conditionsTested = '';
        this.gearForm.verdict = '';
        this.api.showToast('Field gear review posted!');
      },
      error: () => this.api.showToast('Could not post gear review.', true),
    });
  }

  formatTime(iso: string): string {
    const dt = new Date(iso);
    const diffH = Math.max(1, Math.round((Date.now() - dt.getTime()) / 3600000));
    if (diffH < 24) return `${diffH}h ago`;
    return `${Math.round(diffH / 24)}d ago`;
  }
}

