import { Component, ElementRef, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ElevationChartComponent } from '../../components/elevation-chart.component';
import { TopoBannerComponent } from '../../components/topo-banner.component';
import { TrekBatch, TrekDetailPayload } from '../../models/trekk.models';
import { TrekkApiService, formatCorridor, formatInr } from '../../services/trekk-api.service';

@Component({
  selector: 'app-trek-detail',
  standalone: true,
  imports: [RouterLink, FormsModule, TopoBannerComponent, ElevationChartComponent],
  template: `
    <div class="container stack-lg">
      <a routerLink="/" class="back-link">← Back to Expedition Storefront</a>

      @if (loading()) {
        <div class="empty-state">Loading expedition brief &amp; live telemetry…</div>
      } @else if (!data()) {
        <div class="empty-state">Expedition not found.</div>
      } @else {
        @let d = data()!;
        @let t = d.trek;

        <!-- Hero Banner -->
        <section class="detail-hero surface-card">
          <div class="detail-banner">
            <app-topo-banner [variant]="t.themeVariant" [seed]="'detail-' + t.slug" />
            <div class="banner-overlay">
              <div class="banner-badges">
                <span class="badge badge-pine">{{ formatCorridor(t.corridor) }}</span>
                <span class="badge badge-glacier mono">{{ t.maxAltitudeM }}m Peak</span>
                <span class="badge" [class.badge-amber]="t.operator.indieGuide" [class.badge-neutral]="!t.operator.indieGuide">
                  {{ t.operator.indieGuide ? 'Independent Certified Guide' : 'Vetted Collective' }}
                </span>
              </div>
              <h1>{{ t.title }}</h1>
              <p class="banner-sub">{{ t.location }} · {{ t.bestSeason }} · SOS: {{ t.sosChannel }}</p>
            </div>
          </div>

          <div class="detail-quick-stats mono">
            <div><span class="qs-lbl">Duration</span><span class="qs-val">{{ t.durationDays }} Days</span></div>
            <div><span class="qs-lbl">Distance</span><span class="qs-val">{{ t.distanceKm }} km</span></div>
            <div><span class="qs-lbl">Elevation Gain</span><span class="qs-val">+{{ t.elevationGainM }}m</span></div>
            <div><span class="qs-lbl">Difficulty</span><span class="qs-val">{{ t.difficulty }}</span></div>
            <div><span class="qs-lbl">Completions</span><span class="qs-val">{{ t.verifiedCompletions }} verified</span></div>
            <div><span class="qs-lbl">Rating</span><span class="qs-val amber">★ {{ t.rating.toFixed(1) }}</span></div>
          </div>
        </section>

        <!-- Main Split Layout -->
        <div class="detail-grid">
          <div class="stack-md">
            <section class="surface-card panel">
              <h2>Overview &amp; Highlights</h2>
              <p class="body-text">{{ t.summary }}</p>
              <ul class="highlight-list">
                @for (item of highlights(t.highlightsCsv); track item) {
                  <li>{{ item }}</li>
                }
              </ul>
              <app-elevation-chart [csv]="t.elevationProfileCsv" />
            </section>

            <!-- Permit & Red-Tape Bundler -->
            <section class="surface-card panel permit-panel">
              <div class="panel-head">
                <h2>Permit &amp; Escrow Bundler</h2>
                <span class="badge badge-pine">One-Click Paperwork</span>
              </div>
              <p class="body-text"><strong>{{ t.permitAuthority }}</strong> — {{ t.permitSummary }}</p>
              <div class="permit-meta">
                <div>
                  <span class="qs-lbl">Permit Fee</span>
                  <span class="mono qs-val">{{ formatInr(t.permitFeeInr) }} / hiker</span>
                </div>
                <div>
                  <span class="qs-lbl">Refund Rule</span>
                  <span class="qs-val">{{ t.refundPolicySummary }}</span>
                </div>
              </div>
            </section>

            <!-- Live Trail Reports tied to this Trek -->
            <section class="surface-card panel">
              <div class="panel-head">
                <h2>Live Trail Intelligence ({{ d.reports.length }})</h2>
                <a routerLink="/community" class="btn btn-ghost btn-sm">Post Report →</a>
              </div>
              @if (d.reports.length === 0) {
                <p class="muted-note">No recent hazard reports logged for this corridor. Check Community Workshop for GPX updates.</p>
              } @else {
                <div class="report-stack">
                  @for (rep of d.reports; track rep.id) {
                    <div class="mini-report">
                      <div class="mini-report-head">
                        <span class="badge" [class.badge-danger]="rep.severity === 'CRITICAL'" [class.badge-amber]="rep.severity === 'CAUTION'" [class.badge-pine]="rep.severity === 'ALL_CLEAR'" [class.badge-glacier]="rep.severity === 'INFO'">
                          {{ rep.category }} · {{ rep.kmMarker }}
                        </span>
                        <span class="mono muted-note">{{ rep.upvotes }} verified</span>
                      </div>
                      <p class="body-text">{{ rep.summary }}</p>
                      <span class="muted-note">{{ rep.authorName }} {{ rep.verifiedHiker ? '· Verified Finisher' : '' }}</span>
                    </div>
                  }
                </div>
              }
            </section>
          </div>

          <!-- Right Sidebar: Trust Audit & Batches -->
          <aside class="stack-md">
            <!-- Trust & Safety Score Card -->
            <section class="surface-card panel">
              <div class="panel-head">
                <h2>Trust &amp; Safety Audit</h2>
                <span class="trust-score mono">{{ t.operator.trustScore }}</span>
              </div>
              <p class="body-text" style="margin-bottom:0.4rem"><strong>{{ t.operator.name }}</strong></p>
              <p class="muted-note">{{ t.operator.certification }} · Guide ratio {{ t.operator.guideRatio }} · {{ t.operator.incidentFreeYears }} incident-free years</p>

              <div class="score-bars">
                <div class="bar-row">
                  <span>Safety &amp; Oxygen Gear</span>
                  <span class="mono">{{ t.operator.safetyGearScore }}%</span>
                  <div class="track"><div class="fill" [style.width.%]="t.operator.safetyGearScore"></div></div>
                </div>
                <div class="bar-row">
                  <span>Medical Certifications</span>
                  <span class="mono">{{ t.operator.medicalCertScore }}%</span>
                  <div class="track"><div class="fill" [style.width.%]="t.operator.medicalCertScore"></div></div>
                </div>
                <div class="bar-row">
                  <span>Refund Compliance</span>
                  <span class="mono">{{ t.operator.refundComplianceScore }}%</span>
                  <div class="track"><div class="fill pine" [style.width.%]="t.operator.refundComplianceScore"></div></div>
                </div>
              </div>

              <div class="verify-pills">
                @if (t.operator.oxygenVerified) {
                  <span class="badge badge-pine">✓ O₂ Cylinder Audited</span>
                }
                @if (t.operator.insuranceVerified) {
                  <span class="badge badge-glacier">✓ Evacuation Insured</span>
                }
              </div>
            </section>

            <!-- Batch Picker -->
            <section class="surface-card panel">
              <h2>Upcoming Verified Batches</h2>

              @if (isLocked()) {
                <div class="gate-alert">
                  <strong>Altitude Unlock Required ({{ t.requiredTierM }}m+)</strong>
                  <p>Your verified logbook is currently at <span class="mono">{{ userAlt() }}m</span>. Complete a qualifying 3,500m+ / 4,500m+ trek in your Logbook to unlock booking on this expedition.</p>
                  <a routerLink="/library" class="btn btn-amber btn-sm">Open Logbook Progression</a>
                </div>
              }

              <div class="batch-list">
                @for (b of d.batches; track b.id) {
                  <div class="batch-card" [class.selected]="selectedBatch()?.id === b.id">
                    <div class="batch-top">
                      <span class="mono batch-dates">{{ b.startDate }} → {{ b.endDate }}</span>
                      <span class="badge" [class.badge-danger]="b.weatherStatus === 'ADVISORY'" [class.badge-amber]="b.weatherStatus === 'CAUTION'" [class.badge-pine]="b.weatherStatus === 'CLEAR'">
                        {{ b.weatherStatus }}
                      </span>
                    </div>
                    <p class="muted-note">{{ b.alertMessage }}</p>
                    <div class="batch-meta mono">
                      <span>Lead: {{ b.leadGuide }}</span>
                      <span>{{ b.maxSeats - b.bookedSeats }}/{{ b.maxSeats }} seats left</span>
                    </div>
                    <div class="batch-foot">
                      <span class="mono price-sm">{{ formatInr(b.priceInr) }}</span>
                      <button
                        type="button"
                        class="btn btn-primary btn-sm"
                        [disabled]="isLocked() || b.bookedSeats >= b.maxSeats"
                        (click)="openBookingDialog(b)"
                      >
                        {{ b.bookedSeats >= b.maxSeats ? 'Full' : (isLocked() ? 'Locked' : 'Reserve in Escrow') }}
                      </button>
                    </div>
                  </div>
                }
              </div>
            </section>
          </aside>
        </div>
      }
    </div>

    <!-- Native Modal Booking + Digital Waiver Dialog -->
    <dialog #bookingDialog closedby="any" aria-labelledby="booking-dialog-title" (click)="onDialogClick($event)">
      @if (data(); as d) {
        @if (selectedBatch(); as b) {
          <form class="modal-form" (ngSubmit)="submitBooking()">
            <div class="modal-head">
              <div>
                <h1 id="booking-dialog-title">Reserve with Escrow Protection</h1>
                <p class="muted-note">{{ d.trek.title }} · {{ b.startDate }} to {{ b.endDate }}</p>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" (click)="closeBookingDialog()" aria-label="Close booking dialog">✕</button>
            </div>

            <div class="modal-body">
              <div class="escrow-banner">
                <strong>Funds held in Trekk Escrow</strong> until your guide checks you back safely at the roadhead. 100% weather/injury refund guaranteed.
              </div>

              <div class="form-row">
                <div class="field">
                  <label for="bk-name">Hiker Full Name</label>
                  <input id="bk-name" class="input" name="hikerName" [(ngModel)]="form.hikerName" required autofocus />
                </div>
                <div class="field">
                  <label for="bk-email">Email for Permit QR</label>
                  <input id="bk-email" type="email" class="input" name="hikerEmail" [(ngModel)]="form.hikerEmail" required />
                </div>
              </div>

              <div class="form-row">
                <div class="field">
                  <label for="bk-sos">Emergency Contact (Name &amp; Phone)</label>
                  <input id="bk-sos" class="input" name="emergencyContact" [(ngModel)]="form.emergencyContact" required />
                </div>
                <div class="field">
                  <label for="bk-travelers">Travelers</label>
                  <input
                    id="bk-travelers"
                    type="number"
                    class="input mono"
                    name="travelers"
                    min="1"
                    [max]="b.maxSeats - b.bookedSeats"
                    [(ngModel)]="form.travelers"
                    required
                  />
                </div>
              </div>

              <label class="waiver-box">
                <input type="checkbox" name="waiverSigned" [(ngModel)]="form.waiverSigned" required />
                <span>
                  I digitally sign the standardized <strong>Trekk Risk &amp; Medical Readiness Waiver</strong>, confirming I meet the physical baseline for {{ d.trek.maxAltitudeM }}m and consent to guide pulse-ox checks and emergency evacuation decisions.
                </span>
              </label>

              <div class="cost-breakdown mono">
                <div><span>Trek fee ({{ form.travelers }} × {{ formatInr(b.priceInr) }})</span><span>{{ formatInr(b.priceInr * form.travelers) }}</span></div>
                <div><span>Auto-bundled permits</span><span>{{ formatInr(d.trek.permitFeeInr * form.travelers) }}</span></div>
                <div class="total"><span>Total Escrow Hold</span><span>{{ formatInr((b.priceInr + d.trek.permitFeeInr) * form.travelers) }}</span></div>
              </div>
            </div>

            <div class="modal-foot">
              <button type="button" class="btn btn-secondary" (click)="closeBookingDialog()">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="submitting() || !form.waiverSigned">
                {{ submitting() ? 'Locking Escrow…' : 'Sign Waiver & Lock Escrow' }}
              </button>
            </div>
          </form>
        }
      }
    </dialog>
  `,
  styles: [`
    .stack-lg { display: flex; flex-direction: column; gap: 1.35rem; }
    .stack-md { display: flex; flex-direction: column; gap: 1.2rem; }
    .back-link { color: var(--text-secondary); font-size: 0.85rem; width: fit-content; }
    .back-link:hover { color: var(--accent-pine); }

    .detail-hero { overflow: clip; }
    .detail-banner { position: relative; min-block-size: 270px; }
    .banner-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      gap: 0.5rem;
      padding: clamp(1.2rem, 3vw, 2rem);
      background: linear-gradient(180deg, rgba(11,17,22,0.12) 0%, rgba(11,17,22,0.88) 100%);
    }
    .banner-badges { display: flex; gap: 0.45rem; flex-wrap: wrap; }
    .banner-overlay h1 { font-size: clamp(1.65rem, 3vw, 2.35rem); }
    .banner-sub { color: var(--text-secondary); font-size: 0.9rem; }

    .detail-quick-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
      gap: 0.9rem;
      padding: 1rem 1.4rem;
      border-block-start: 1px solid var(--border-subtle);
      background: #0d151b;
    }
    .qs-lbl {
      display: block;
      font-size: 0.68rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      font-family: var(--font-body);
    }
    .qs-val {
      display: block;
      font-size: 0.92rem;
      font-weight: 600;
      margin-top: 0.14rem;
    }
    .qs-val.amber { color: var(--accent-amber); }

    .detail-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.95fr);
      gap: 1.25rem;
      align-items: start;
    }
    .panel {
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.9rem;
    }
    .panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    .body-text {
      color: var(--text-secondary);
      font-size: 0.9rem;
      line-height: 1.55;
    }
    .muted-note {
      color: var(--text-muted);
      font-size: 0.8rem;
    }
    .highlight-list {
      margin: 0;
      padding-inline-start: 1.2rem;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 0.45rem 1.2rem;
      color: var(--text-primary);
      font-size: 0.88rem;
    }
    .permit-panel {
      border-color: rgba(61, 214, 140, 0.25);
    }
    .permit-meta {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 0.9rem;
      padding: 0.85rem;
      background: #0c141a;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-subtle);
    }
    .report-stack { display: flex; flex-direction: column; gap: 0.75rem; }
    .mini-report {
      padding: 0.85rem;
      background: #0d161d;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
    .mini-report-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .trust-score {
      background: var(--accent-pine-dim);
      border: 1px solid rgba(61, 214, 140, 0.45);
      color: var(--accent-pine);
      padding: 0.28rem 0.65rem;
      border-radius: var(--radius-sm);
      font-size: 1.15rem;
      font-weight: 700;
    }
    .score-bars { display: flex; flex-direction: column; gap: 0.7rem; margin-top: 0.25rem; }
    .bar-row {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 0.3rem;
      font-size: 0.82rem;
      color: var(--text-secondary);
    }
    .track {
      grid-column: 1 / -1;
      height: 6px;
      background: #0b1116;
      border-radius: var(--radius-pill);
      overflow: clip;
    }
    .fill { height: 100%; background: var(--accent-glacier); border-radius: var(--radius-pill); }
    .fill.pine { background: var(--accent-pine); }
    .verify-pills { display: flex; gap: 0.45rem; flex-wrap: wrap; }

    .gate-alert {
      background: var(--accent-amber-dim);
      border: 1px solid rgba(242, 162, 79, 0.35);
      border-radius: var(--radius-sm);
      padding: 0.9rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      font-size: 0.84rem;
      color: #ffe0bd;
    }
    .batch-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .batch-card {
      padding: 0.9rem;
      background: #0d161d;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .batch-card.selected { border-color: var(--accent-pine); }
    .batch-top, .batch-meta, .batch-foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
    .batch-dates { font-size: 0.84rem; font-weight: 600; }
    .batch-meta { font-size: 0.74rem; color: var(--text-secondary); }
    .price-sm { font-size: 1rem; font-weight: 700; color: var(--accent-pine); }

    /* Modal styling */
    .modal-form { display: flex; flex-direction: column; }
    .modal-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      padding: 1.25rem 1.4rem;
      border-block-end: 1px solid var(--border-subtle);
    }
    .modal-head h1 { font-size: 1.25rem; }
    .modal-body {
      padding: 1.25rem 1.4rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .escrow-banner {
      background: var(--accent-pine-dim);
      border: 1px solid rgba(61, 214, 140, 0.35);
      border-radius: var(--radius-sm);
      padding: 0.75rem 0.9rem;
      font-size: 0.84rem;
      color: #c8f7df;
    }
    .form-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 0.85rem;
    }
    .waiver-box {
      display: flex;
      gap: 0.65rem;
      align-items: flex-start;
      padding: 0.8rem;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: #0c141a;
      font-size: 0.82rem;
      color: var(--text-secondary);
      cursor: pointer;
    }
    .waiver-box input {
      margin-top: 0.2rem;
      accent-color: var(--accent-pine);
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }
    .cost-breakdown {
      background: #0c141a;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      padding: 0.8rem 0.95rem;
      display: flex;
      flex-direction: column;
      gap: 0.38rem;
      font-size: 0.84rem;
    }
    .cost-breakdown > div { display: flex; justify-content: space-between; color: var(--text-secondary); }
    .cost-breakdown .total {
      border-block-start: 1px solid var(--border-subtle);
      padding-top: 0.45rem;
      margin-top: 0.2rem;
      color: var(--accent-pine);
      font-weight: 700;
      font-size: 0.96rem;
    }
    .modal-foot {
      display: flex;
      justify-content: flex-end;
      gap: 0.65rem;
      padding: 1rem 1.4rem;
      border-block-start: 1px solid var(--border-subtle);
    }

    @media (max-width: 920px) {
      .detail-grid { grid-template-columns: 1fr; }
    }
  `],
})
export class TrekDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(TrekkApiService);
  @ViewChild('bookingDialog') bookingDialog?: ElementRef<HTMLDialogElement>;

  readonly formatInr = formatInr;
  readonly formatCorridor = formatCorridor;

  readonly data = signal<TrekDetailPayload | null>(null);
  readonly loading = signal(true);
  readonly selectedBatch = signal<TrekBatch | null>(null);
  readonly submitting = signal(false);

  readonly userAlt = computed(() => this.api.currentProfile()?.maxVerifiedAltitudeM ?? 3850);
  readonly isLocked = computed(() => {
    const t = this.data()?.trek;
    return t ? t.requiredTierM > this.userAlt() : false;
  });

  form = {
    hikerName: 'Arjun Nair',
    hikerEmail: 'arjun@trekk.club',
    emergencyContact: '+91 98201 44210 (Meera Nair)',
    travelers: 1,
    waiverSigned: false,
  };

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug');
      if (slug) this.load(slug);
    });
  }

  load(slug: string): void {
    this.loading.set(true);
    this.api.getTrekDetail(slug).subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
        const prof = this.api.currentProfile();
        if (prof) {
          this.form.hikerName = prof.displayName;
          this.form.hikerEmail = prof.email;
          this.form.emergencyContact = prof.emergencyContact;
        }
      },
      error: () => {
        this.data.set(null);
        this.loading.set(false);
      },
    });
  }

  highlights(csv: string): string[] {
    return (csv || '').split('|').map((s) => s.trim()).filter(Boolean);
  }

  openBookingDialog(batch: TrekBatch): void {
    this.selectedBatch.set(batch);
    this.form.travelers = 1;
    this.form.waiverSigned = false;
    setTimeout(() => this.bookingDialog?.nativeElement.showModal(), 0);
  }

  closeBookingDialog(): void {
    this.bookingDialog?.nativeElement.close();
  }

  // Fallback for browsers without native dialog closedby support (e.g., Safari)
  onDialogClick(event: MouseEvent): void {
    const dialog = this.bookingDialog?.nativeElement;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const inside =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;
    if (!inside) dialog.close();
  }

  submitBooking(): void {
    const d = this.data();
    const b = this.selectedBatch();
    if (!d || !b) return;
    this.submitting.set(true);
    this.api
      .createBooking({
        trekId: d.trek.id,
        batchId: b.id,
        hikerName: this.form.hikerName,
        hikerEmail: this.form.hikerEmail,
        emergencyContact: this.form.emergencyContact,
        travelers: this.form.travelers,
        waiverSigned: this.form.waiverSigned,
      })
      .subscribe({
        next: (booking) => {
          this.submitting.set(false);
          this.closeBookingDialog();
          this.api.showToast(`Confirmed ${booking.referenceCode}! Held safely in escrow until safe return.`);
          this.load(d.trek.slug);
        },
        error: (err) => {
          this.submitting.set(false);
          this.api.showToast(err?.error?.message || 'Booking failed. Please check details.', true);
        },
      });
  }
}

