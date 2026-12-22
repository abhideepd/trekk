import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { formatInr } from '../../services/trekk-api.service';

@Component({
  selector: 'app-trust-policy',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="container stack-lg">
      <header class="page-head">
        <span class="badge badge-pine">The "2-Hour Refund" Equivalent for Mountains</span>
        <h1>Trust, Escrow &amp; Safety Architecture</h1>
        <p class="page-sub">Putting humans on a mountain carries real physical stakes. Trekk makes safety audits un-bribeable, holds operator payouts in escrow until safe return, and automates weather/injury refunds.</p>
      </header>

      <!-- Interactive Refund Calculator -->
      <section class="surface-card panel">
        <h2>Interactive Refund Guarantee Calculator</h2>
        <div class="calc-grid">
          <div class="form-stack">
            <div class="field">
              <label for="calc-total">Booking Total (₹)</label>
              <input id="calc-total" type="number" class="input mono" [(ngModel)]="bookingTotal" min="500" step="500" />
            </div>
            <div class="field">
              <label for="calc-reason">Cancellation Reason</label>
              <select id="calc-reason" class="select" [(ngModel)]="reason">
                <option value="WEATHER">Severe Weather / Landslide / Pass Closure</option>
                <option value="INJURY">Verified Injury or Medical Advisory</option>
                <option value="PERMIT">Forest Dept / SERNANP Permit Rejection</option>
                <option value="PERSONAL">Personal Change of Plans</option>
              </select>
            </div>
            <div class="field">
              <label for="calc-days">Days Before Departure: <strong class="mono">{{ daysBefore() }} days</strong></label>
              <input id="calc-days" type="range" min="0" max="14" [ngModel]="daysBefore()" (ngModelChange)="daysBefore.set($event)" />
            </div>
          </div>

          <div class="calc-result">
            <span class="badge badge-pine">{{ refundPolicyLabel() }}</span>
            <div class="refund-amt mono">{{ formatInr(refundAmount()) }}</div>
            <p class="body-text">{{ refundExplanation() }}</p>
            <div class="escrow-note mono">Escrow Source: Trekk Protected Reserve · Instant Return</div>
          </div>
        </div>
      </section>

      <!-- The Four Non-Software Moats -->
      <section class="pillar-grid">
        <article class="surface-card pillar">
          <span class="pillar-num mono">01</span>
          <h3>Non-Bribeable Trust Score</h3>
          <p class="body-text">Every guide and collective is scored out of 100 across verified IMF/IFMGA/WFR credentials, oxygen &amp; Gamow-bag audits, guide-to-hiker ratios, incident history, and historical refund compliance.</p>
        </article>
        <article class="surface-card pillar">
          <span class="pillar-num mono">02</span>
          <h3>Why Stay On-Platform</h3>
          <p class="body-text">Just like Steam solved piracy with service, Trekk beats off-platform booking by bundling forest/park permits, group rescue insurance, split escrow payments, and verified summit logs seamlessly.</p>
        </article>
        <article class="surface-card pillar">
          <span class="pillar-num mono">03</span>
          <h3>Permit &amp; Red-Tape Bundler</h3>
          <p class="body-text">Whether it is Karnataka's Aranya Vihaara quota, Uttarakhand forest passes, or Peru's 500/day SERNANP Inca Trail permits—one passport profile files your paperwork cleanly.</p>
        </article>
        <article class="surface-card pillar">
          <span class="pillar-num mono">04</span>
          <h3>24/7 Emergency Escalation</h3>
          <p class="body-text">Every confirmed batch pairs VHF/Garmin inReach check-in frequencies with emergency contact records, blood group cards, and regional rescue desk escalation numbers.</p>
        </article>
      </section>

      <div class="cta-strip surface-card">
        <div>
          <h3>Ready to explore vetted routes?</h3>
          <p class="muted-note">Compare independent certified mountain guides directly against large collectives with zero opaque markups.</p>
        </div>
        <div class="cta-btns">
          <a routerLink="/" class="btn btn-primary">Explore Expeditions</a>
          <a routerLink="/guide-os" class="btn btn-secondary">Open Guide OS</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stack-lg { display: flex; flex-direction: column; gap: 1.4rem; }
    .page-head h1 { font-size: clamp(1.7rem, 3vw, 2.35rem); margin-top: 0.45rem; }
    .page-sub { color: var(--text-secondary); font-size: 0.95rem; margin-top: 0.4rem; max-width: 72ch; }
    .panel { padding: 1.35rem; display: flex; flex-direction: column; gap: 1rem; }

    .calc-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 1.4rem;
      align-items: center;
    }
    .form-stack { display: flex; flex-direction: column; gap: 0.95rem; }
    input[type="range"] { accent-color: var(--accent-pine); width: 100%; }

    .calc-result {
      padding: 1.35rem;
      background: #0d161d;
      border: 1px solid rgba(61, 214, 140, 0.35);
      border-radius: var(--radius-md);
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      align-items: flex-start;
    }
    .refund-amt {
      font-size: clamp(2rem, 4vw, 2.6rem);
      font-weight: 700;
      color: var(--accent-pine);
    }
    .escrow-note { font-size: 0.74rem; color: var(--accent-glacier); }

    .pillar-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 1rem;
    }
    .pillar {
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
    }
    .pillar-num { color: var(--accent-amber); font-size: 0.85rem; font-weight: 700; }
    .body-text { color: var(--text-secondary); font-size: 0.88rem; line-height: 1.55; }
    .muted-note { color: var(--text-muted); font-size: 0.85rem; }

    .cta-strip {
      padding: 1.25rem 1.4rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .cta-btns { display: flex; gap: 0.6rem; flex-wrap: wrap; }

    @media (max-width: 800px) {
      .calc-grid { grid-template-columns: 1fr; }
    }
  `],
})
export class TrustPolicyComponent {
  readonly formatInr = formatInr;

  bookingTotal = 12000;
  reason = 'WEATHER';
  readonly daysBefore = signal(4);

  readonly refundPct = computed(() => {
    if (this.reason === 'WEATHER' || this.reason === 'INJURY' || this.reason === 'PERMIT') {
      return 1;
    }
    if (this.daysBefore() >= 3) return 1;
    if (this.daysBefore() >= 1) return 0.8;
    return 0.5;
  });

  readonly refundAmount = computed(() => Math.round(this.bookingTotal * this.refundPct()));

  readonly refundPolicyLabel = computed(() =>
    this.refundPct() === 1 ? '100% Escrow Refund Guaranteed' : `${Math.round(this.refundPct() * 100)}% Escrow Refund`
  );

  readonly refundExplanation = computed(() => {
    if (this.reason === 'WEATHER' || this.reason === 'INJURY' || this.reason === 'PERMIT') {
      return 'Protected under Trekk’s no-questions-asked safety guarantee. Full escrow amount returns automatically before operator settlement.';
    }
    if (this.daysBefore() >= 3) {
      return 'Cancelling 72+ hours ahead unlocks a full escrow refund with zero operator penalty.';
    }
    if (this.daysBefore() >= 1) {
      return 'Between 24–72 hours prior, 80% returns immediately while 20% covers already-committed local homestay & ration prep.';
    }
    return 'Under 24 hours, 50% returns while committed guide & permit reservations remain protected.';
  });
}

