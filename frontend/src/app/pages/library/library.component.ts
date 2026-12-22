import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Booking, ChecklistItem, ProfilePayload } from '../../models/trekk.models';
import { TrekkApiService, formatInr } from '../../services/trekk-api.service';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="container stack-lg">
      @if (!data()) {
        <div class="empty-state">Loading hiker logbook &amp; altitude library…</div>
      } @else {
        @let p = data()!.profile;

        <header class="surface-card profile-hero">
          <div>
            <span class="badge badge-pine">Unified Hiker Logbook · &#64;{{ p.handle }}</span>
            <h1>{{ p.displayName }}</h1>
            <p class="hero-sub">{{ p.bio }}</p>
            <p class="muted-meta">{{ p.homeBase }} · Blood Group <strong class="mono">{{ p.bloodGroup }}</strong> · SOS: {{ p.emergencyContact }}</p>
          </div>
          <div class="kpi-grid profile-kpis">
            <div class="kpi-card">
              <div class="kpi-label">Max Verified Alt</div>
              <div class="kpi-value glacier">{{ p.maxVerifiedAltitudeM }}m</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Verified Summits</div>
              <div class="kpi-value pine">{{ p.verifiedSummitsCount }}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Total Distance</div>
              <div class="kpi-value">{{ p.totalDistanceKm }} km</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Total Gain</div>
              <div class="kpi-value amber">+{{ p.totalElevationGainM }}m</div>
            </div>
          </div>
        </header>

        <!-- Altitude Progression Unlock Tree -->
        <section class="surface-card panel">
          <div class="panel-head">
            <div>
              <h2>Altitude Progression &amp; Unlocks</h2>
              <p class="muted-meta">Just like Steam achievements—verified completions unlock higher-altitude technical routes safely.</p>
            </div>
            <span class="badge badge-glacier mono">Current: {{ p.maxVerifiedAltitudeM }}m</span>
          </div>
          <div class="tier-track">
            @for (tier of data()!.tiers; track tier.label) {
              <div class="tier-card" [class.unlocked]="tier.unlocked">
                <div class="tier-top">
                  <span class="mono tier-alt">{{ tier.altitudeM === 0 ? 'Base' : tier.altitudeM + 'm+' }}</span>
                  <span class="badge" [class.badge-pine]="tier.unlocked" [class.badge-neutral]="!tier.unlocked">
                    {{ tier.unlocked ? 'Unlocked' : 'Locked' }}
                  </span>
                </div>
                <strong>{{ tier.label }}</strong>
                <p class="muted-meta">{{ tier.perks }}</p>
              </div>
            }
          </div>
        </section>

        <div class="two-col">
          <!-- Bookings & Escrow Controls -->
          <section class="surface-card panel">
            <div class="panel-head">
              <h2>My Expeditions &amp; Escrow ({{ data()!.bookings.length }})</h2>
              <a routerLink="/" class="btn btn-secondary btn-sm">Browse Treks</a>
            </div>
            <div class="booking-stack">
              @for (b of data()!.bookings; track b.id) {
                <article class="booking-card">
                  <div class="bk-top">
                    <div>
                      <span class="mono ref-code">{{ b.referenceCode }}</span>
                      <h3><a [routerLink]="['/trek', b.trekSlug]">{{ b.trekTitle }}</a></h3>
                    </div>
                    <span class="badge"
                      [class.badge-pine]="b.escrowStatus === 'RELEASED_TO_OPERATOR'"
                      [class.badge-glacier]="b.escrowStatus === 'HELD_IN_ESCROW'"
                      [class.badge-amber]="b.escrowStatus.startsWith('REFUNDED')"
                    >
                      {{ formatEscrow(b.escrowStatus) }}
                    </span>
                  </div>

                  <div class="bk-meta mono">
                    <span>{{ b.startDate }} → {{ b.endDate }}</span>
                    <span>{{ b.travelers }} hiker(s)</span>
                    <span>{{ formatInr(b.totalAmountInr) }}</span>
                    <span>Permit: {{ b.permitBundleStatus }}</span>
                  </div>

                  @if (b.bookingStatus === 'CONFIRMED') {
                    <div class="bk-actions">
                      <button type="button" class="btn btn-primary btn-sm" (click)="markComplete(b)">
                        ✓ Safe Return (Release Escrow &amp; Log Summit)
                      </button>
                      <button type="button" class="btn btn-danger btn-sm" (click)="cancelWithWeather(b)">
                        Weather/Injury Refund
                      </button>
                    </div>
                  } @else if (b.bookingStatus === 'CANCELLED') {
                    <p class="refund-note">
                      Refunded <strong>{{ formatInr(b.refundAmountInr) }}</strong> · Reason: {{ b.refundReason }}
                    </p>
                  } @else {
                    <p class="complete-note">
                      Verified summit logged ({{ b.trekAltitudeM }}m). Escrow released cleanly to operator.
                    </p>
                  }
                </article>
              }
            </div>
          </section>

          <!-- Interactive Gear Checklist -->
          <section class="surface-card panel">
            <div class="panel-head">
              <div>
                <h2>Expedition Gear Checklist</h2>
                <p class="muted-meta">{{ packedCount() }}/{{ data()!.checklist.length }} packed · <strong class="mono">{{ totalWeightKg() }} kg</strong> total weight</p>
              </div>
            </div>

            <form class="add-item-row" (ngSubmit)="addItem()">
              <label for="item-label" class="sr-only">Checklist item name</label>
              <input id="item-label" class="input" name="label" placeholder="Add gear item (e.g. Gaiters)…" [(ngModel)]="newItem.label" required />
              <select class="select cat-select" name="category" [(ngModel)]="newItem.category" aria-label="Gear category">
                <option value="ESSENTIAL">Essential</option>
                <option value="LAYERS">Layers</option>
                <option value="SAFETY">Safety</option>
                <option value="PERMITS">Permits</option>
                <option value="ELECTRONICS">Electronics</option>
              </select>
              <input class="input mono wt-input" type="number" min="0" name="weightGrams" placeholder="g" [(ngModel)]="newItem.weightGrams" aria-label="Weight in grams" />
              <button type="submit" class="btn btn-primary btn-sm">Add</button>
            </form>

            <ul class="checklist">
              @for (item of data()!.checklist; track item.id) {
                <li [class.packed]="item.packed">
                  <label class="check-label">
                    <input type="checkbox" [checked]="item.packed" (change)="toggleItem(item)" />
                    <span class="item-txt">{{ item.label }}</span>
                  </label>
                  <div class="check-meta">
                    <span class="badge badge-neutral">{{ item.category }}</span>
                    <span class="mono wt-tag">{{ item.weightGrams }}g</span>
                    <button type="button" class="btn btn-ghost btn-sm" (click)="removeItem(item)" aria-label="Remove item">✕</button>
                  </div>
                </li>
              }
            </ul>
          </section>
        </div>
      }
    </div>
  `,
  styles: [`
    .stack-lg { display: flex; flex-direction: column; gap: 1.35rem; }
    .profile-hero {
      padding: clamp(1.2rem, 3vw, 1.8rem);
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
      gap: 1.4rem;
      align-items: center;
    }
    .profile-hero h1 { font-size: clamp(1.7rem, 2.8vw, 2.2rem); margin-top: 0.45rem; }
    .hero-sub { color: var(--text-secondary); margin-top: 0.3rem; font-size: 0.92rem; }
    .muted-meta { color: var(--text-muted); font-size: 0.8rem; margin-top: 0.25rem; }
    .profile-kpis { grid-template-columns: repeat(2, 1fr); }
    .kpi-value.pine { color: var(--accent-pine); }
    .kpi-value.glacier { color: var(--accent-glacier); }
    .kpi-value.amber { color: var(--accent-amber); }

    .panel { padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem; }
    .panel-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap; }

    .tier-track {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
      gap: 0.75rem;
    }
    .tier-card {
      padding: 0.9rem;
      border-radius: var(--radius-sm);
      border: 1px dashed var(--border-strong);
      background: #0d151b;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      opacity: 0.72;
    }
    .tier-card.unlocked {
      border-style: solid;
      border-color: rgba(61, 214, 140, 0.38);
      background: linear-gradient(180deg, rgba(61,214,140,0.08), #0d151b);
      opacity: 1;
    }
    .tier-top { display: flex; justify-content: space-between; align-items: center; }
    .tier-alt { color: var(--accent-glacier); font-weight: 700; font-size: 0.82rem; }

    .two-col {
      display: grid;
      grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
      gap: 1.25rem;
      align-items: start;
    }
    .booking-stack { display: flex; flex-direction: column; gap: 0.85rem; }
    .booking-card {
      padding: 1rem;
      background: #0d161d;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }
    .bk-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.75rem; flex-wrap: wrap; }
    .ref-code { font-size: 0.73rem; color: var(--accent-glacier); }
    .bk-top h3 { font-size: 1.02rem; margin-top: 0.15rem; }
    .bk-meta { display: flex; gap: 0.85rem; flex-wrap: wrap; font-size: 0.78rem; color: var(--text-secondary); }
    .bk-actions { display: flex; gap: 0.55rem; flex-wrap: wrap; }
    .refund-note { font-size: 0.8rem; color: var(--accent-amber); }
    .complete-note { font-size: 0.8rem; color: var(--accent-pine); }

    .add-item-row { display: grid; grid-template-columns: 1fr auto 74px auto; gap: 0.45rem; }
    .cat-select { width: auto; }
    .wt-input { padding-inline: 0.5rem; }
    .checklist { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.45rem; }
    .checklist li {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding: 0.55rem 0.7rem;
      background: #0d161d;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
    }
    .checklist li.packed .item-txt { text-decoration: line-through; color: var(--text-muted); }
    .check-label { display: flex; align-items: center; gap: 0.55rem; cursor: pointer; font-size: 0.87rem; }
    .check-label input { accent-color: var(--accent-pine); width: 15px; height: 15px; }
    .check-meta { display: flex; align-items: center; gap: 0.4rem; }
    .wt-tag { font-size: 0.74rem; color: var(--text-secondary); min-width: 44px; text-align: end; }

    @media (max-width: 960px) {
      .profile-hero, .two-col { grid-template-columns: 1fr; }
      .add-item-row { grid-template-columns: 1fr 1fr; }
    }
  `],
})
export class LibraryComponent implements OnInit {
  private readonly api = inject(TrekkApiService);
  readonly formatInr = formatInr;

  readonly data = signal<ProfilePayload | null>(null);
  newItem = { label: '', category: 'ESSENTIAL', weightGrams: 150 };

  readonly packedCount = computed(() => this.data()?.checklist.filter((c) => c.packed).length ?? 0);
  readonly totalWeightKg = computed(() => {
    const g = (this.data()?.checklist ?? []).reduce((sum, item) => sum + item.weightGrams, 0);
    return (g / 1000).toFixed(2);
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getProfile().subscribe((res) => this.data.set(res));
  }

  markComplete(b: Booking): void {
    this.api.completeBooking(b.id).subscribe({
      next: () => {
        this.api.showToast(`Summit verified for ${b.trekTitle}! Escrow released & altitude progression updated.`);
        this.load();
      },
      error: (err) => this.api.showToast(err?.error?.message || 'Unable to complete booking.', true),
    });
  }

  cancelWithWeather(b: Booking): void {
    this.api.cancelBooking(b.id, 'Weather advisory / personal injury guarantee').subscribe({
      next: (updated) => {
        this.api.showToast(`Instant escrow refund issued: ${formatInr(updated.refundAmountInr)} (${updated.referenceCode}).`);
        this.load();
      },
      error: (err) => this.api.showToast(err?.error?.message || 'Cancellation failed.', true),
    });
  }

  addItem(): void {
    if (!this.newItem.label.trim()) return;
    this.api.addChecklistItem({ ...this.newItem }).subscribe((item) => {
      this.data.update((d) => (d ? { ...d, checklist: [...d.checklist, item] } : d));
      this.newItem.label = '';
    });
  }

  toggleItem(item: ChecklistItem): void {
    this.api.toggleChecklistItem(item.id).subscribe((updated) => {
      this.data.update((d) =>
        d ? { ...d, checklist: d.checklist.map((c) => (c.id === updated.id ? updated : c)) } : d
      );
    });
  }

  removeItem(item: ChecklistItem): void {
    this.api.deleteChecklistItem(item.id).subscribe(() => {
      this.data.update((d) =>
        d ? { ...d, checklist: d.checklist.filter((c) => c.id !== item.id) } : d
      );
    });
  }

  formatEscrow(status: string): string {
    switch (status) {
      case 'HELD_IN_ESCROW': return 'Held in Escrow';
      case 'RELEASED_TO_OPERATOR': return 'Released · Safe Return';
      case 'REFUNDED_FULL': return '100% Refunded';
      case 'REFUNDED_PARTIAL': return 'Partial Refund';
      default: return status;
    }
  }
}

