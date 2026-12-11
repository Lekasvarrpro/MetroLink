import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideCalculator,
  LucideCircleCheck,
  LucideCircleX,
  LucideInfo,
  LucideShieldCheck,
} from '@lucide/angular';
import { FareService } from '../../core/services/fare.service';
import { SessionStoreService } from '../../core/services/session-store.service';
import { StationsService } from '../../core/services/stations.service';
import { parseApiError } from '../../core/services/api-error.util';
import { FareResponse, Station } from '../../shared/models/api.models';

@Component({
  selector: 'app-fare-calculator',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CurrencyPipe,
    LucideCalculator,
    LucideCircleCheck,
    LucideCircleX,
    LucideShieldCheck,
    LucideInfo,
  ],
  template: `
    <div class="fare-page ml-page-enter" [class.public-pad]="!isPortalRoute()">
      <div class="page-head">
        <div>
          <span class="page-kicker">Pricing Transparency</span>
          <h1>Fare Breakdown &amp; Daily Cap Calculator</h1>
          <p class="page-sub">
            Queries <code>POST /api/Fare/calculate</code> to inspect base fare, distance charge, TransferSaver discount, and daily cap limits.
          </p>
        </div>
      </div>

      <div class="fare-grid">
        <div class="ml-card form-card">
          <h2>Journey Parameters</h2>

          <form [formGroup]="form" (ngSubmit)="calculate()" class="fare-form" novalidate>
            <div class="ml-field">
              <label class="ml-label" for="fc-op">Operator</label>
              <select id="fc-op" class="ml-select" formControlName="operatorId">
                @if (operatorIds().length > 0) {
                  @for (opId of operatorIds(); track opId) {
                    <option [ngValue]="opId">{{ stationsService.getOperatorSummary(opId).label }}</option>
                  }
                } @else {
                  <option [ngValue]="1">Operator #1 · Metro</option>
                  <option [ngValue]="2">Operator #2 · Bus</option>
                }
              </select>
            </div>

            <div class="two-col">
              <div class="ml-field">
                <label class="ml-label" for="fc-dist">Distance (km)</label>
                <input
                  id="fc-dist"
                  type="number"
                  step="0.5"
                  min="0.1"
                  max="500"
                  class="ml-input"
                  formControlName="distanceKm"
                />
              </div>

              <div class="ml-field">
                <label class="ml-label" for="fc-prev">Prior Daily Spending (₹)</label>
                <input
                  id="fc-prev"
                  type="number"
                  step="1"
                  min="0"
                  class="ml-input"
                  formControlName="previousJourneySpending"
                />
              </div>
            </div>

            <label class="transfer-check">
              <input type="checkbox" formControlName="isTransfer" />
              <span>Include TransferSaver Discount</span>
            </label>

            @if (errorMsg()) {
              <div class="ml-alert ml-alert-danger" role="alert">
                <svg lucideCircleX [size]="18"></svg>
                <div>{{ errorMsg() }}</div>
              </div>
            }

            <button type="submit" class="ml-btn ml-btn-primary ml-btn-lg" [disabled]="loading() || form.invalid">
              <svg lucideCalculator [size]="17"></svg>
              <span>{{ loading() ? 'Calculating...' : 'Calculate Fare Breakdown' }}</span>
            </button>
          </form>
        </div>

        <div class="ml-card result-card">
          @if (fareResult(); as r) {
            <div class="res-head">
              <div>
                <span class="ml-badge ml-badge-success">Live Backend Calculation</span>
                <h2>Fare Breakdown</h2>
              </div>
              <div class="final-box">
                <span class="final-lbl">Final Fare</span>
                <span class="final-val">{{ r.finalFare | currency: 'INR' : 'symbol' : '1.2-2' }}</span>
              </div>
            </div>

            <div class="ml-alert ml-alert-info msg-box">
              <svg lucideCircleCheck [size]="18"></svg>
              <div>{{ r.message }}</div>
            </div>

            <div class="breakdown-table">
              <div class="bd-row">
                <span>Base Fare</span>
                <strong>{{ r.baseFare | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
              </div>
              <div class="bd-row">
                <span>Distance Charge</span>
                <strong>{{ r.distanceFare | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
              </div>
              <div class="bd-row">
                <span>Original Fare (Base + Distance)</span>
                <strong>{{ r.originalFare | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
              </div>
              <div class="bd-row">
                <span>Transfer Discount</span>
                <strong class="discount">-{{ r.transferDiscount | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
              </div>
              <div class="bd-row bd-total">
                <span>Final Payable Fare</span>
                <strong>{{ r.finalFare | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
              </div>
            </div>

            <div class="cap-box">
              <div class="cap-head">
                <span class="cap-title">
                  <svg lucideShieldCheck [size]="16"></svg>
                  <span>Daily Fare Cap Progress</span>
                </span>
                <span class="cap-nums">
                  {{ r.dailySpending | currency: 'INR' : 'symbol' : '1.2-2' }} /
                  {{ r.dailyCap | currency: 'INR' : 'symbol' : '1.2-2' }}
                </span>
              </div>
              <div class="cap-track">
                <div class="cap-fill" [style.width.%]="capPercent(r)"></div>
              </div>
            </div>
          } @else {
            <div class="placeholder-box">
              <div class="ph-icon"><svg lucideInfo [size]="22"></svg></div>
              <h3>Inspect Live Pricing</h3>
              <p>
                Submit parameters on the left to retrieve the official fare breakdown, transfer discount, and daily cap from the MetroLink API.
              </p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .fare-page {
        display: flex;
        flex-direction: column;
        gap: 22px;
      }

      .public-pad {
        max-width: 1240px;
        margin: 0 auto;
        padding: 36px 24px 0;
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

      .fare-grid {
        display: grid;
        grid-template-columns: 0.95fr 1.05fr;
        gap: 22px;
        align-items: start;
      }

      .form-card,
      .result-card {
        padding: 26px;
      }

      .fare-form {
        margin-top: 18px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .two-col {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 14px;
      }

      .transfer-check {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 12px 14px;
        border-radius: 10px;
        background: var(--ml-surface-muted);
        border: 1px solid var(--ml-border);
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
      }

      .res-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 16px;
      }

      .res-head h2 {
        margin-top: 8px;
        font-size: 20px;
      }

      .final-box {
        text-align: right;
      }

      .final-lbl {
        display: block;
        font-size: 12px;
        color: var(--ml-text-500);
      }

      .final-val {
        font-family: var(--ml-font-display);
        font-size: 32px;
        font-weight: 800;
        color: var(--ml-navy-900);
      }

      .msg-box {
        margin-top: 16px;
      }

      .breakdown-table {
        margin-top: 18px;
        display: flex;
        flex-direction: column;
        gap: 11px;
      }

      .bd-row {
        display: flex;
        justify-content: space-between;
        font-size: 14px;
        color: var(--ml-text-700);
        padding-bottom: 10px;
        border-bottom: 1px solid var(--ml-border);
      }

      .bd-row .discount {
        color: var(--ml-success-text);
      }

      .bd-total {
        border-bottom: none;
        padding-bottom: 0;
        font-size: 16px;
        font-weight: 700;
        color: var(--ml-navy-900);
      }

      .cap-box {
        margin-top: 20px;
        padding: 16px;
        border-radius: 12px;
        background: var(--ml-surface-muted);
        border: 1px solid var(--ml-border);
      }

      .cap-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        font-size: 13px;
        font-weight: 600;
      }

      .cap-title {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--ml-navy-900);
      }

      .cap-track {
        margin-top: 10px;
        height: 10px;
        border-radius: 999px;
        background: #e2e8f0;
        overflow: hidden;
      }

      .cap-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, var(--ml-blue-500), var(--ml-cyan-500));
        transition: width 300ms ease;
      }

      .placeholder-box {
        padding: 32px 12px;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }

      .ph-icon {
        width: 46px;
        height: 46px;
        border-radius: 12px;
        background: var(--ml-blue-50);
        color: var(--ml-blue-600);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .placeholder-box p {
        max-width: 400px;
        font-size: 13.5px;
        color: var(--ml-text-500);
      }

      @media (max-width: 900px) {
        .fare-grid,
        .two-col {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class FareCalculatorComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly fareService = inject(FareService);
  readonly stationsService = inject(StationsService);
  private readonly sessionStore = inject(SessionStoreService);

  readonly stations = signal<Station[]>([]);
  readonly loading = signal(false);
  readonly errorMsg = signal<string | null>(null);
  readonly fareResult = signal<FareResponse | null>(null);

  readonly operatorIds = computed(() => {
    const ids = new Set(this.stations().map((s) => s.operatorId));
    return Array.from(ids).sort((a, b) => a - b);
  });

  readonly form = this.fb.nonNullable.group({
    operatorId: [1, [Validators.required]],
    distanceKm: [10, [Validators.required, Validators.min(0.1), Validators.max(500)]],
    previousJourneySpending: [0, [Validators.required, Validators.min(0)]],
    isTransfer: [false],
  });

  isPortalRoute(): boolean {
    return this.router.url.startsWith('/app/');
  }

  ngOnInit(): void {
    const spend = this.sessionStore.estimatedDailySpending();
    if (spend > 0) {
      this.form.patchValue({ previousJourneySpending: Number(spend.toFixed(2)) });
    }
    this.stationsService.getStations().subscribe({
      next: (list) => this.stations.set(list),
      error: () => {
        // Fallback operator IDs remain selectable
      },
    });
  }

  calculate(): void {
    if (this.form.invalid) return;
    const val = this.form.getRawValue();
    const opStations = this.stations().filter((s) => s.operatorId === Number(val.operatorId));

    this.loading.set(true);
    this.errorMsg.set(null);

    this.fareService
      .calculateFare({
        originStationId: opStations[0]?.id ?? 1,
        destinationStationId: opStations[1]?.id ?? 2,
        operatorId: Number(val.operatorId),
        distanceKm: val.distanceKm,
        isTransfer: val.isTransfer,
        previousJourneySpending: val.previousJourneySpending,
      })
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          this.fareResult.set(res);
        },
        error: (err) => {
          this.loading.set(false);
          this.fareResult.set(null);
          this.errorMsg.set(parseApiError(err).message);
        },
      });
  }

  capPercent(r: FareResponse): number {
    if (!r.dailyCap || r.dailyCap <= 0) return 0;
    return Math.min(100, Math.round((r.dailySpending / r.dailyCap) * 100));
  }
}
