import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  LucideArrowLeftRight,
  LucideArrowRight,
  LucideCalculator,
  LucideCheck,
  LucideCircleCheck,
  LucideCircleX,
  LucideCopy,
  LucideInfo,
  LucideQrCode,
  LucideRefreshCw,
  LucideRoute,
} from '@lucide/angular';
import { FareService } from '../../core/services/fare.service';
import { JourneyService } from '../../core/services/journey.service';
import { SessionStoreService } from '../../core/services/session-store.service';
import { StationsService } from '../../core/services/stations.service';
import { ToastService } from '../../core/services/toast.service';
import { parseApiError } from '../../core/services/api-error.util';
import { QrCodeDisplayComponent } from '../../shared/components/qr-code-display/qr-code-display.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { FareResponse, PlanJourneyResponse, Station } from '../../shared/models/api.models';

@Component({
  selector: 'app-journey-planner',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CurrencyPipe,
    DatePipe,
    QrCodeDisplayComponent,
    StatusBadgeComponent,
    LucideRoute,
    LucideCalculator,
    LucideArrowLeftRight,
    LucideArrowRight,
    LucideCircleCheck,
    LucideCircleX,
    LucideQrCode,
    LucideCopy,
    LucideCheck,
    LucideRefreshCw,
    LucideInfo,
  ],
  template: `
    <div class="planner-page ml-page-enter">
      <div class="page-head">
        <div>
          <span class="page-kicker">Trip Booking &amp; Ticketing</span>
          <h1>Journey Planner</h1>
          <p class="page-sub">
            Select stations within the same operator corridor, estimate your fare, and issue an active QR ticket.
          </p>
        </div>

        <button
          type="button"
          class="ml-btn ml-btn-secondary"
          (click)="loadStations()"
          [disabled]="stationsLoading()"
        >
          <svg lucideRefreshCw [size]="16" [class.ml-spin]="stationsLoading()"></svg>
          <span>Reload Stations</span>
        </button>
      </div>

      @if (stationsError()) {
        <div class="ml-alert ml-alert-danger">
          <svg lucideCircleX [size]="18"></svg>
          <div>
            <strong>Stations could not be loaded:</strong> {{ stationsError() }}
          </div>
        </div>
      }

      <div class="planner-grid">
        <!-- Left Form -->
        <div class="ml-card planner-card">
          <h2>Configure Route</h2>
          <p class="card-sub">
            Per backend rules, origin and destination must be distinct stations belonging to the selected operator.
          </p>

          <form [formGroup]="form" class="planner-form" novalidate>
            <div class="ml-field">
              <label class="ml-label" for="plan-operator">Transit Operator</label>
              <select
                id="plan-operator"
                class="ml-select"
                formControlName="operatorId"
                (change)="onOperatorChange()"
              >
                @if (operatorIds().length > 0) {
                  @for (opId of operatorIds(); track opId) {
                    <option [ngValue]="opId">
                      {{ stationsService.getOperatorSummary(opId).label }}
                    </option>
                  }
                } @else {
                  <option [ngValue]="1">Operator #1 · Metro</option>
                  <option [ngValue]="2">Operator #2 · Bus</option>
                }
              </select>
            </div>

            <div class="station-pair">
              <div class="ml-field">
                <label class="ml-label" for="plan-origin">Origin Station</label>
                <select
                  id="plan-origin"
                  class="ml-select"
                  formControlName="originStationId"
                  [class.is-invalid]="sameStationError()"
                >
                  <option [ngValue]="0" disabled>Select origin station</option>
                  @for (s of operatorStations(); track s.id) {
                    <option [ngValue]="s.id">{{ s.name }} ({{ s.code }})</option>
                  }
                </select>
              </div>

              <button
                type="button"
                class="swap-btn"
                (click)="swapStations()"
                aria-label="Swap origin and destination stations"
                [disabled]="operatorStations().length < 2"
              >
                <svg lucideArrowLeftRight [size]="17"></svg>
              </button>

              <div class="ml-field">
                <label class="ml-label" for="plan-dest">Destination Station</label>
                <select
                  id="plan-dest"
                  class="ml-select"
                  formControlName="destinationStationId"
                  [class.is-invalid]="sameStationError()"
                >
                  <option [ngValue]="0" disabled>Select destination station</option>
                  @for (s of operatorStations(); track s.id) {
                    <option [ngValue]="s.id">{{ s.name }} ({{ s.code }})</option>
                  }
                </select>
              </div>
            </div>

            @if (sameStationError()) {
              <div class="ml-error-text">Origin and destination stations must be different.</div>
            }

            <div class="two-col">
              <div class="ml-field">
                <label class="ml-label" for="plan-distance">Distance (km)</label>
                <input
                  id="plan-distance"
                  type="number"
                  step="0.5"
                  min="0.1"
                  max="500"
                  class="ml-input"
                  formControlName="distanceKm"
                />
                <span class="ml-hint-text">Accepted range: 0.1 – 500 km</span>
              </div>

              <div class="ml-field">
                <label class="ml-label" for="plan-prev-spend">Previous Daily Spending (₹)</label>
                <input
                  id="plan-prev-spend"
                  type="number"
                  step="1"
                  min="0"
                  class="ml-input"
                  formControlName="previousJourneySpending"
                />
                <span class="ml-hint-text">Applied toward operator's daily fare cap</span>
              </div>
            </div>

            <label class="transfer-toggle">
              <input type="checkbox" formControlName="isTransfer" />
              <div>
                <strong>Apply TransferSaver Discount</strong>
                <div class="toggle-sub">Eligible when transferring from a prior transit leg</div>
              </div>
            </label>

            @if (actionError()) {
              <div class="ml-alert ml-alert-danger" role="alert">
                <svg lucideCircleX [size]="18"></svg>
                <div>{{ actionError() }}</div>
              </div>
            }

            <div class="form-actions">
              <button
                type="button"
                class="ml-btn ml-btn-secondary"
                (click)="estimateFare()"
                [disabled]="estimating() || booking() || !canSubmit()"
              >
                <svg lucideCalculator [size]="17"></svg>
                <span>{{ estimating() ? 'Estimating...' : 'Estimate Fare' }}</span>
              </button>

              <button
                type="button"
                class="ml-btn ml-btn-primary"
                (click)="confirmJourney()"
                [disabled]="booking() || estimating() || !canSubmit()"
              >
                <svg lucideRoute [size]="17"></svg>
                <span>{{ booking() ? 'Issuing Ticket...' : 'Confirm Journey & Issue QR' }}</span>
              </button>
            </div>
          </form>
        </div>

        <!-- Right Output Panel -->
        <div class="planner-side">
          @if (confirmedJourney(); as booked) {
            <div class="ml-card confirmed-card">
              <div class="confirmed-banner">
                <svg lucideCircleCheck [size]="20"></svg>
                <div>
                  <strong>Journey #{{ booked.journeyId }} Confirmed</strong>
                  <span>{{ booked.origin }} → {{ booked.destination }}</span>
                </div>
              </div>

              <div class="qr-center">
                <app-qr-code-display [token]="booked.ticket.qrToken" [size]="184" />
                <div class="ticket-badges">
                  <app-status-badge [status]="booked.ticket.status" />
                  <span class="expires-chip">Expires: {{ booked.ticket.expiresAt | date: 'short' }}</span>
                </div>

                <div class="token-copy-box">
                  <code class="ml-mono token-str">{{ booked.ticket.qrToken }}</code>
                  <button
                    type="button"
                    class="ml-btn ml-btn-ghost ml-btn-sm"
                    (click)="copyToken(booked.ticket.qrToken)"
                  >
                    @if (copied()) {
                      <svg lucideCheck [size]="15"></svg>
                    } @else {
                      <svg lucideCopy [size]="15"></svg>
                    }
                  </button>
                </div>
              </div>

              <div class="fare-breakdown-list">
                <div class="fb-row">
                  <span>Base Fare</span>
                  <strong>{{ booked.fare.baseFare | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
                </div>
                <div class="fb-row">
                  <span>Distance Fare</span>
                  <strong>{{ booked.fare.distanceFare | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
                </div>
                <div class="fb-row">
                  <span>Transfer Discount</span>
                  <strong class="discount">-{{ booked.fare.transferDiscount | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
                </div>
                <div class="fb-row fb-total">
                  <span>Final Fare (Charged at Tap-Out)</span>
                  <strong>{{ booked.fare.finalFare | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
                </div>
              </div>

              <a routerLink="/app/tickets" class="ml-btn ml-btn-accent full-btn">
                <svg lucideQrCode [size]="17"></svg>
                <span>Go to QR Tickets &amp; Gate Tap-In</span>
                <svg lucideArrowRight [size]="16"></svg>
              </a>
            </div>
          } @else if (fareEstimate(); as est) {
            <div class="ml-card estimate-card">
              <div class="est-head">
                <span class="ml-badge ml-badge-info">Live Fare Estimate</span>
                <div class="est-price">{{ est.finalFare | currency: 'INR' : 'symbol' : '1.2-2' }}</div>
              </div>

              <p class="est-msg">{{ est.message }}</p>

              <div class="fare-breakdown-list">
                <div class="fb-row">
                  <span>Base Fare</span>
                  <strong>{{ est.baseFare | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
                </div>
                <div class="fb-row">
                  <span>Distance Charge</span>
                  <strong>{{ est.distanceFare | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
                </div>
                <div class="fb-row">
                  <span>Original Fare</span>
                  <strong>{{ est.originalFare | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
                </div>
                <div class="fb-row">
                  <span>Transfer Discount</span>
                  <strong class="discount">-{{ est.transferDiscount | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
                </div>
                <div class="fb-row">
                  <span>Updated Daily Spend / Cap</span>
                  <strong>
                    {{ est.dailySpending | currency: 'INR' : 'symbol' : '1.2-2' }} /
                    {{ est.dailyCap | currency: 'INR' : 'symbol' : '1.2-2' }}
                  </strong>
                </div>
              </div>
            </div>
          } @else {
            <div class="ml-card guide-card">
              <div class="guide-icon"><svg lucideInfo [size]="20"></svg></div>
              <h3>How Journey Confirmation Works</h3>
              <ul class="guide-list">
                <li><strong>Step 1:</strong> Estimate fare via <code>POST /api/Fare/calculate</code>.</li>
                <li><strong>Step 2:</strong> Confirm journey via <code>POST /api/Journeys/plan</code> to receive your unique 64-char QR token.</li>
                <li><strong>Step 3:</strong> Wallet deduction occurs automatically when you Tap-Out at the exit gate.</li>
              </ul>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .planner-page {
        display: flex;
        flex-direction: column;
        gap: 22px;
      }

      .page-head {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 16px;
        flex-wrap: wrap;
      }

      .page-kicker {
        display: inline-block;
        font-size: 11.5px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--ml-cyan-600);
        margin-bottom: 4px;
      }

      .page-head h1 {
        font-size: 26px;
        font-weight: 800;
      }

      .page-sub {
        margin-top: 4px;
        font-size: 14px;
        color: var(--ml-text-500);
      }

      .planner-grid {
        display: grid;
        grid-template-columns: 1.15fr 0.85fr;
        gap: 22px;
        align-items: start;
      }

      .planner-card {
        padding: 26px;
      }

      .planner-card h2 {
        font-size: 19px;
      }

      .card-sub {
        margin-top: 4px;
        font-size: 13.5px;
        color: var(--ml-text-500);
      }

      .planner-form {
        margin-top: 22px;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }

      .station-pair {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        gap: 12px;
        align-items: end;
      }

      .swap-btn {
        height: 44px;
        width: 44px;
        border-radius: 12px;
        border: 1px solid var(--ml-border-strong);
        background: var(--ml-surface-muted);
        color: var(--ml-navy-900);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .swap-btn:hover:not(:disabled) {
        background: var(--ml-blue-50);
        border-color: var(--ml-blue-500);
      }

      .two-col {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 14px;
      }

      .transfer-toggle {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 14px 16px;
        border-radius: 12px;
        border: 1px solid var(--ml-border);
        background: var(--ml-surface-muted);
        cursor: pointer;
      }

      .transfer-toggle input {
        margin-top: 3px;
      }

      .toggle-sub {
        font-size: 12.5px;
        color: var(--ml-text-500);
      }

      .form-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }

      .confirmed-card,
      .estimate-card,
      .guide-card {
        padding: 24px;
      }

      .confirmed-banner {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 14px;
        border-radius: 12px;
        background: var(--ml-success-bg);
        color: var(--ml-success-text);
        border: 1px solid var(--ml-success-border);
      }

      .confirmed-banner strong {
        display: block;
        font-size: 14.5px;
      }

      .confirmed-banner span {
        font-size: 12.5px;
      }

      .qr-center {
        margin-top: 20px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
      }

      .ticket-badges {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        justify-content: center;
      }

      .expires-chip {
        font-size: 12px;
        color: var(--ml-text-500);
      }

      .token-copy-box {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 10px;
        border-radius: 10px;
        background: var(--ml-surface-muted);
        border: 1px solid var(--ml-border);
      }

      .token-str {
        flex: 1;
        font-size: 11.5px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .fare-breakdown-list {
        margin-top: 18px;
        padding-top: 16px;
        border-top: 1px solid var(--ml-border);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .fb-row {
        display: flex;
        justify-content: space-between;
        font-size: 13.5px;
        color: var(--ml-text-700);
      }

      .fb-row .discount {
        color: var(--ml-success-text);
      }

      .fb-total {
        padding-top: 10px;
        border-top: 1px dashed var(--ml-border-strong);
        font-weight: 700;
        color: var(--ml-navy-900);
      }

      .full-btn {
        width: 100%;
        margin-top: 18px;
      }

      .est-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .est-price {
        font-family: var(--ml-font-display);
        font-size: 28px;
        font-weight: 800;
        color: var(--ml-navy-900);
      }

      .est-msg {
        margin-top: 10px;
        font-size: 13.5px;
        color: var(--ml-text-700);
      }

      .guide-icon {
        width: 40px;
        height: 40px;
        border-radius: 10px;
        background: var(--ml-info-bg);
        color: var(--ml-info-text);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 12px;
      }

      .guide-card h3 {
        font-size: 17px;
      }

      .guide-list {
        margin: 12px 0 0;
        padding-left: 18px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        font-size: 13.5px;
        color: var(--ml-text-700);
      }

      @media (max-width: 980px) {
        .planner-grid {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 640px) {
        .station-pair,
        .two-col {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class JourneyPlannerComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  readonly stationsService = inject(StationsService);
  private readonly fareService = inject(FareService);
  private readonly journeyService = inject(JourneyService);
  private readonly sessionStore = inject(SessionStoreService);
  private readonly toast = inject(ToastService);

  readonly stationsLoading = signal(true);
  readonly stationsError = signal<string | null>(null);
  readonly allStations = signal<Station[]>([]);

  readonly estimating = signal(false);
  readonly booking = signal(false);
  readonly actionError = signal<string | null>(null);

  readonly fareEstimate = signal<FareResponse | null>(null);
  readonly confirmedJourney = signal<PlanJourneyResponse | null>(null);
  readonly copied = signal(false);

  readonly form = this.fb.nonNullable.group({
    operatorId: [1, [Validators.required]],
    originStationId: [0, [Validators.required, Validators.min(1)]],
    destinationStationId: [0, [Validators.required, Validators.min(1)]],
    distanceKm: [6.5, [Validators.required, Validators.min(0.1), Validators.max(500)]],
    previousJourneySpending: [0, [Validators.required, Validators.min(0)]],
    isTransfer: [false],
  });

  readonly selectedOperatorId = signal(1);

  readonly operatorIds = computed(() => {
    const ids = new Set(this.allStations().map((s) => s.operatorId));
    return Array.from(ids).sort((a, b) => a - b);
  });

  readonly operatorStations = computed(() => {
    const op = Number(this.selectedOperatorId());
    return this.allStations().filter((s) => s.operatorId === op);
  });

  ngOnInit(): void {
    const initialSpend = this.sessionStore.estimatedDailySpending();
    if (initialSpend > 0) {
      this.form.patchValue({ previousJourneySpending: Number(initialSpend.toFixed(2)) });
    }
    this.loadStations();
  }

  loadStations(): void {
    this.stationsLoading.set(true);
    this.stationsError.set(null);

    this.stationsService.getStations().subscribe({
      next: (list) => {
        this.stationsLoading.set(false);
        this.allStations.set(list);

        const qOrigin = Number(this.route.snapshot.queryParamMap.get('originId'));
        const qOp = Number(this.route.snapshot.queryParamMap.get('operatorId'));

        const defaultOp = qOp || list[0]?.operatorId || 1;
        this.selectedOperatorId.set(defaultOp);
        this.form.patchValue({ operatorId: defaultOp });

        const opStations = list.filter((s) => s.operatorId === defaultOp);
        const originId =
          opStations.find((s) => s.id === qOrigin)?.id ?? opStations[0]?.id ?? 0;
        const destId =
          opStations.find((s) => s.id !== originId)?.id ?? 0;

        this.form.patchValue({
          originStationId: originId,
          destinationStationId: destId,
        });
      },
      error: (err) => {
        this.stationsLoading.set(false);
        this.stationsError.set(parseApiError(err).message);
      },
    });
  }

  onOperatorChange(): void {
    const op = Number(this.form.controls.operatorId.value);
    this.selectedOperatorId.set(op);
    const opStations = this.allStations().filter((s) => s.operatorId === op);
    this.form.patchValue({
      originStationId: opStations[0]?.id ?? 0,
      destinationStationId: opStations[1]?.id ?? 0,
    });
    this.fareEstimate.set(null);
    this.confirmedJourney.set(null);
    this.actionError.set(null);
  }

  swapStations(): void {
    const o = this.form.controls.originStationId.value;
    const d = this.form.controls.destinationStationId.value;
    this.form.patchValue({ originStationId: d, destinationStationId: o });
  }

  sameStationError(): boolean {
    const o = Number(this.form.controls.originStationId.value);
    const d = Number(this.form.controls.destinationStationId.value);
    return o > 0 && d > 0 && o === d;
  }

  canSubmit(): boolean {
    return this.form.valid && !this.sameStationError();
  }

  estimateFare(): void {
    if (!this.canSubmit()) return;
    this.estimating.set(true);
    this.actionError.set(null);
    this.confirmedJourney.set(null);

    this.fareService.calculateFare(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.estimating.set(false);
        this.fareEstimate.set(res);
      },
      error: (err) => {
        this.estimating.set(false);
        this.actionError.set(parseApiError(err).message);
      },
    });
  }

  confirmJourney(): void {
    if (!this.canSubmit()) return;
    const payload = this.form.getRawValue();
    const origin = this.allStations().find((s) => s.id === Number(payload.originStationId));
    const dest = this.allStations().find((s) => s.id === Number(payload.destinationStationId));

    this.booking.set(true);
    this.actionError.set(null);

    this.journeyService.planJourney(payload).subscribe({
      next: (res) => {
        this.booking.set(false);
        this.confirmedJourney.set(res);
        this.fareEstimate.set(res.fare);

        if (origin && dest) {
          this.sessionStore.recordPlannedJourney(res, {
            origin,
            destination: dest,
            operatorId: payload.operatorId,
            distanceKm: payload.distanceKm,
            isTransfer: payload.isTransfer,
          });
        }

        this.toast.success(
          'Journey Confirmed',
          `QR ticket #${res.ticket.id} generated for ${res.origin} → ${res.destination}.`,
        );
      },
      error: (err) => {
        this.booking.set(false);
        const msg = parseApiError(err).message;
        this.actionError.set(msg);
        this.toast.error('Journey Planning Failed', msg);
      },
    });
  }

  copyToken(token: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(token).then(() => {
        this.copied.set(true);
        setTimeout(() => this.copied.set(false), 1800);
      });
    }
  }
}
