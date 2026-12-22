import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OperatorWorkspacePayload, TrekBatch } from '../../models/trekk.models';
import { TrekkApiService, formatInr } from '../../services/trekk-api.service';

@Component({
  selector: 'app-operator-os',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="container stack-lg">
      <header class="page-head">
        <div>
          <span class="badge badge-amber">Guide OS · "Steamworks" for Operators</span>
          <h1>Run Expeditions Without WhatsApp Chaos</h1>
          <p class="page-sub">Publish batches, broadcast weather/safety alerts, track digital waivers, auto-bundle permits, and receive guaranteed escrow payouts after safe roadhead check-in.</p>
        </div>
      </header>

      @if (!ws()) {
        <div class="empty-state">Loading Guide OS telemetry…</div>
      } @else {
        @let w = ws()!;

        <section class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Escrow Pending Safe Return</div>
            <div class="kpi-value glacier">{{ formatInr(w.heldInEscrowInr) }}</div>
            <div class="kpi-sub">Protected until batch sign-out</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Released Payouts</div>
            <div class="kpi-value pine">{{ formatInr(w.releasedPayoutsInr) }}</div>
            <div class="kpi-sub">Direct bank / UPI settlement</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Refunds Processed</div>
            <div class="kpi-value amber">{{ formatInr(w.refundedInr) }}</div>
            <div class="kpi-sub">Automated escrow returns</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Digital Waivers Signed</div>
            <div class="kpi-value">{{ w.waiversSigned }}</div>
            <div class="kpi-sub">Standardized risk &amp; medical forms</div>
          </div>
        </section>

        <div class="os-grid">
          <!-- Batch & Weather Alert Console -->
          <section class="surface-card panel">
            <h2>Active Batches &amp; Safety Broadcast</h2>
            <div class="batch-list">
              @for (b of w.batches; track b.id) {
                <article class="os-batch">
                  <div class="row-top">
                    <div>
                      <strong>{{ b.trekTitle }}</strong>
                      <div class="mono meta-sm">{{ b.startDate }} → {{ b.endDate }} · Lead: {{ b.leadGuide }} · {{ b.bookedSeats }}/{{ b.maxSeats }} booked</div>
                    </div>
                    <span class="badge" [class.badge-danger]="b.weatherStatus === 'ADVISORY'" [class.badge-amber]="b.weatherStatus === 'CAUTION'" [class.badge-pine]="b.weatherStatus === 'CLEAR'">
                      {{ b.weatherStatus }}
                    </span>
                  </div>
                  <p class="alert-text">{{ b.alertMessage }}</p>
                  <div class="alert-actions">
                    <button type="button" class="btn btn-secondary btn-sm" (click)="setAlert(b, 'CLEAR', 'Green light: trail & weather nominal. Mandatory headlamp check at trailhead.')">Mark Clear</button>
                    <button type="button" class="btn btn-secondary btn-sm" (click)="setAlert(b, 'CAUTION', 'Wind & mist caution above treeline. 3-layer shell & early start required.')">Push Caution</button>
                    <button type="button" class="btn btn-danger btn-sm" (click)="setAlert(b, 'ADVISORY', 'Weather advisory active. Standby for 100% penalty-free reschedule or refund.')">Push Advisory</button>
                  </div>
                </article>
              }
            </div>
          </section>

          <!-- Publish New Batch Form -->
          <aside class="surface-card panel">
            <h2>Publish New Departure Batch</h2>
            <form class="form-stack" (ngSubmit)="publishBatch()">
              <div class="field">
                <label for="op-trek">Expedition Route</label>
                <select id="op-trek" class="select" name="trekId" [(ngModel)]="form.trekId" required>
                  @for (t of w.treks; track t.id) {
                    <option [ngValue]="t.id">{{ t.title }}</option>
                  }
                </select>
              </div>
              <div class="form-row">
                <div class="field">
                  <label for="op-start">Start Date</label>
                  <input id="op-start" type="date" class="input mono" name="startDate" [(ngModel)]="form.startDate" required />
                </div>
                <div class="field">
                  <label for="op-end">End Date</label>
                  <input id="op-end" type="date" class="input mono" name="endDate" [(ngModel)]="form.endDate" required />
                </div>
              </div>
              <div class="form-row">
                <div class="field">
                  <label for="op-seats">Max Seats</label>
                  <input id="op-seats" type="number" min="2" max="20" class="input mono" name="maxSeats" [(ngModel)]="form.maxSeats" required />
                </div>
                <div class="field">
                  <label for="op-price">Base Price (₹)</label>
                  <input id="op-price" type="number" min="500" class="input mono" name="priceInr" [(ngModel)]="form.priceInr" required />
                </div>
              </div>
              <div class="field">
                <label for="op-guide">Certified Lead Guide</label>
                <input id="op-guide" class="input" name="leadGuide" placeholder="e.g. Kedar Kulkarni" [(ngModel)]="form.leadGuide" required />
              </div>
              <div class="field">
                <label for="op-alert">Initial Briefing Note</label>
                <textarea id="op-alert" class="textarea" name="alertMessage" placeholder="Gear focus, arrival hub, weather outlook…" [(ngModel)]="form.alertMessage"></textarea>
              </div>
              <button type="submit" class="btn btn-primary">Publish Batch to Storefront</button>
            </form>
          </aside>
        </div>

        <!-- Operator Trust & Certification Directory -->
        <section class="surface-card panel">
          <h2>Audited Guides &amp; Collectives</h2>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Operator</th>
                  <th>Type</th>
                  <th>Certification</th>
                  <th>Guide Ratio</th>
                  <th>Safety Gear</th>
                  <th>Trust Score</th>
                  <th>Expeditions</th>
                </tr>
              </thead>
              <tbody>
                @for (op of w.operators; track op.id) {
                  <tr>
                    <td><strong>{{ op.name }}</strong></td>
                    <td>
                      <span class="badge" [class.badge-pine]="op.indieGuide" [class.badge-neutral]="!op.indieGuide">
                        {{ op.indieGuide ? 'Indie Guide' : 'Collective' }}
                      </span>
                    </td>
                    <td>{{ op.certification }}</td>
                    <td class="mono">{{ op.guideRatio }}</td>
                    <td class="mono">{{ op.oxygenVerified ? 'O₂ + Ins.' : 'Standard' }}</td>
                    <td class="mono pine-txt"><strong>{{ op.trustScore }}/100</strong></td>
                    <td class="mono">{{ op.totalExpeditions }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      }
    </div>
  `,
  styles: [`
    .stack-lg { display: flex; flex-direction: column; gap: 1.35rem; }
    .page-head h1 { font-size: clamp(1.6rem, 2.8vw, 2.2rem); margin-top: 0.45rem; }
    .page-sub { color: var(--text-secondary); font-size: 0.92rem; margin-top: 0.35rem; max-width: 70ch; }
    .kpi-value.pine { color: var(--accent-pine); }
    .kpi-value.glacier { color: var(--accent-glacier); }
    .kpi-value.amber { color: var(--accent-amber); }

    .os-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.45fr) minmax(0, 0.9fr);
      gap: 1.25rem;
      align-items: start;
    }
    .panel { padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem; }
    .batch-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .os-batch {
      padding: 0.95rem;
      background: #0d161d;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .row-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.7rem; flex-wrap: wrap; }
    .meta-sm { font-size: 0.75rem; color: var(--text-muted); margin-top: 0.16rem; }
    .alert-text { font-size: 0.85rem; color: var(--text-secondary); }
    .alert-actions { display: flex; gap: 0.45rem; flex-wrap: wrap; }

    .form-stack { display: flex; flex-direction: column; gap: 0.8rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.7rem; }

    .table-wrap { overflow-x: auto; }
    .data-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; min-width: 680px; }
    .data-table th, .data-table td {
      padding: 0.7rem 0.65rem;
      text-align: start;
      border-block-end: 1px solid var(--border-subtle);
    }
    .data-table th {
      color: var(--text-muted);
      font-size: 0.74rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .pine-txt { color: var(--accent-pine); }

    @media (max-width: 960px) {
      .os-grid { grid-template-columns: 1fr; }
    }
  `],
})
export class OperatorOsComponent implements OnInit {
  private readonly api = inject(TrekkApiService);
  readonly formatInr = formatInr;
  readonly ws = signal<OperatorWorkspacePayload | null>(null);

  form = {
    trekId: 1,
    startDate: new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 24 * 86400000).toISOString().slice(0, 10),
    maxSeats: 10,
    priceInr: 4500,
    leadGuide: 'Kedar Kulkarni',
    alertMessage: '',
  };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getOperatorWorkspace().subscribe((res) => {
      this.ws.set(res);
      if (res.treks.length && !res.treks.some((t) => t.id === this.form.trekId)) {
        this.form.trekId = res.treks[0].id;
      }
    });
  }

  publishBatch(): void {
    this.api.createBatch({ ...this.form }).subscribe({
      next: (batch) => {
        this.api.showToast(`Published new batch for ${batch.trekTitle} (${batch.startDate}).`);
        this.form.alertMessage = '';
        this.load();
      },
      error: (err) => this.api.showToast(err?.error?.message || 'Could not publish batch.', true),
    });
  }

  setAlert(batch: TrekBatch, status: string, msg: string): void {
    this.api.updateBatchAlert(batch.id, status, msg).subscribe((updated) => {
      this.ws.update((w) =>
        w ? { ...w, batches: w.batches.map((b) => (b.id === updated.id ? updated : b)) } : w
      );
      this.api.showToast(`Broadcast updated to ${status} for ${batch.trekTitle}.`);
    });
  }
}

