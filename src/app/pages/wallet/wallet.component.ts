import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideArrowDownLeft,
  LucideArrowUpRight,
  LucideCircleX,
  LucideCreditCard,
  LucideInfo,
  LucidePlus,
  LucideRefreshCw,
} from '@lucide/angular';
import { SessionStoreService } from '../../core/services/session-store.service';
import { ToastService } from '../../core/services/toast.service';
import { WalletService } from '../../core/services/wallet.service';
import { parseApiError } from '../../core/services/api-error.util';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-wallet',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CurrencyPipe,
    DatePipe,
    StatusBadgeComponent,
    EmptyStateComponent,
    LucidePlus,
    LucideRefreshCw,
    LucideCreditCard,
    LucideInfo,
    LucideCircleX,
    LucideArrowDownLeft,
    LucideArrowUpRight,
  ],
  template: `
    <div class="wallet-page ml-page-enter">
      <div class="page-head">
        <div>
          <span class="page-kicker">Account Balance</span>
          <h1>Transit Wallet</h1>
          <p class="page-sub">
            View your live MetroLink balance, run demo top-ups, and review session credit/debit ledger entries.
          </p>
        </div>

        <button
          type="button"
          class="ml-btn ml-btn-secondary"
          (click)="loadBalance()"
          [disabled]="loading()"
        >
          <svg lucideRefreshCw [size]="16" [class.ml-spin]="loading()"></svg>
          <span>Refresh Balance</span>
        </button>
      </div>

      <div class="wallet-grid">
        <!-- Balance + Top-Up -->
        <div class="wallet-col">
          <section class="balance-hero">
            <div class="bh-top">
              <span class="bh-label">Available Wallet Balance</span>
              <span class="bh-chip">INR · Live API</span>
            </div>

            @if (loading()) {
              <div class="ml-skeleton bh-skel"></div>
            } @else if (balanceError()) {
              <div class="bh-err">
                <svg lucideCircleX [size]="18"></svg>
                <span>{{ balanceError() }}</span>
              </div>
            } @else {
              <div class="bh-amount">{{ balance() | currency: 'INR' : 'symbol' : '1.2-2' }}</div>
              <div class="bh-msg">{{ balanceMessage() }}</div>
            }
          </section>

          <section class="ml-card topup-card">
            <div class="topup-head">
              <div>
                <h2>Add Funds (Demo Top-Up)</h2>
                <p>Calls <code>POST /api/Wallet/topup</code> with amounts between ₹1 and ₹10,000.</p>
              </div>
              <span class="ml-badge ml-badge-warning">Demo Gateway</span>
            </div>

            <div class="ml-alert ml-alert-info demo-notice">
              <svg lucideInfo [size]="18"></svg>
              <div>
                The backend wallet service implements a demonstration top-up endpoint without an external payment gateway.
              </div>
            </div>

            <div class="preset-row">
              @for (preset of presets; track preset) {
                <button
                  type="button"
                  class="preset-chip"
                  [class.is-active]="form.controls.amount.value === preset"
                  (click)="form.controls.amount.setValue(preset)"
                >
                  + ₹{{ preset }}
                </button>
              }
            </div>

            <form [formGroup]="form" (ngSubmit)="submitTopUp()" class="topup-form" novalidate>
              <div class="ml-field">
                <label class="ml-label" for="topup-amount">Top-Up Amount (₹)</label>
                <div class="ml-input-wrap">
                  <span class="ml-input-icon"><svg lucideCreditCard [size]="17"></svg></span>
                  <input
                    id="topup-amount"
                    type="number"
                    step="1"
                    min="1"
                    max="10000"
                    class="ml-input has-icon"
                    [class.is-invalid]="isAmountInvalid()"
                    formControlName="amount"
                    placeholder="500"
                  />
                </div>
                @if (isAmountInvalid()) {
                  <span class="ml-error-text">Enter an amount between ₹1 and ₹10,000.</span>
                }
              </div>

              @if (topupError()) {
                <div class="ml-alert ml-alert-danger" role="alert">
                  <svg lucideCircleX [size]="18"></svg>
                  <div>{{ topupError() }}</div>
                </div>
              }

              <button type="submit" class="ml-btn ml-btn-primary ml-btn-lg" [disabled]="toppingUp() || form.invalid">
                <svg lucidePlus [size]="17"></svg>
                <span>{{ toppingUp() ? 'Processing Demo Top-Up...' : 'Add Funds to Wallet' }}</span>
              </button>
            </form>
          </section>
        </div>

        <!-- Session Transactions -->
        <section class="ml-card tx-panel">
          <div class="tx-head">
            <div>
              <h2>Transaction Activity</h2>
              <p class="tx-sub">Credits &amp; fare debits captured from live API responses during your session</p>
            </div>
          </div>

          <div class="ml-alert ml-alert-info tx-api-note">
            <svg lucideInfo [size]="17"></svg>
            <div>
              Historical ledger retrieval (<code>GET /api/Wallet/transactions</code>) is not yet exposed by the backend API; entries below reflect live operations in this session.
            </div>
          </div>

          @if (sessionStore.transactions().length === 0) {
            <app-empty-state
              title="No session transactions yet"
              description="Perform a demo top-up or complete a journey via Tap-Out to see real Credit and Debit records here."
            />
          } @else {
            <div class="tx-list">
              @for (tx of sessionStore.transactions(); track tx.id) {
                <div class="tx-item">
                  <div class="tx-icon" [class.is-credit]="tx.type === 'Credit'" [class.is-debit]="tx.type === 'Debit'">
                    @if (tx.type === 'Credit') {
                      <svg lucideArrowDownLeft [size]="17"></svg>
                    } @else {
                      <svg lucideArrowUpRight [size]="17"></svg>
                    }
                  </div>
                  <div class="tx-body">
                    <div class="tx-top">
                      <strong>{{ tx.description }}</strong>
                      <span class="tx-amount" [class.credit]="tx.type === 'Credit'">
                        {{ tx.type === 'Credit' ? '+' : '-' }}{{ tx.amount | currency: 'INR' : 'symbol' : '1.2-2' }}
                      </span>
                    </div>
                    <div class="tx-meta">
                      <app-status-badge [status]="tx.type" />
                      <span class="ml-mono">{{ tx.reference }}</span>
                      <span>Balance: {{ tx.balanceAfter | currency: 'INR' : 'symbol' : '1.2-2' }}</span>
                      <span>{{ tx.timestamp | date: 'short' }}</span>
                    </div>
                  </div>
                </div>
              }
            </div>
          }
        </section>
      </div>
    </div>
  `,
  styles: [
    `
      .wallet-page {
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

      .wallet-grid {
        display: grid;
        grid-template-columns: 0.95fr 1.05fr;
        gap: 22px;
        align-items: start;
      }

      .wallet-col {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .balance-hero {
        padding: 28px;
        border-radius: var(--ml-radius-xl);
        background: linear-gradient(135deg, var(--ml-navy-900) 0%, #173463 100%);
        color: #ffffff;
        box-shadow: var(--ml-shadow-md);
      }

      .bh-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .bh-label {
        font-size: 13px;
        color: #cbd5e1;
        font-weight: 600;
      }

      .bh-chip {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 700;
        background: rgba(6, 182, 212, 0.2);
        color: var(--ml-cyan-400);
      }

      .bh-amount {
        margin-top: 12px;
        font-family: var(--ml-font-display);
        font-size: 40px;
        font-weight: 800;
        letter-spacing: -0.02em;
      }

      .bh-msg {
        margin-top: 6px;
        font-size: 13px;
        color: #94a3b8;
      }

      .bh-skel {
        margin-top: 14px;
        height: 46px;
        width: 190px;
        opacity: 0.35;
      }

      .bh-err {
        margin-top: 14px;
        display: flex;
        align-items: center;
        gap: 8px;
        color: #fca5a5;
        font-size: 13.5px;
      }

      .topup-card {
        padding: 24px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .topup-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
      }

      .topup-head h2 {
        font-size: 18px;
      }

      .topup-head p {
        margin-top: 3px;
        font-size: 13px;
        color: var(--ml-text-500);
      }

      .preset-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .preset-chip {
        padding: 8px 14px;
        border-radius: 999px;
        border: 1px solid var(--ml-border-strong);
        background: var(--ml-surface-muted);
        color: var(--ml-text-900);
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
      }

      .preset-chip.is-active {
        background: var(--ml-navy-900);
        color: #ffffff;
        border-color: var(--ml-navy-900);
      }

      .topup-form {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .tx-panel {
        padding: 24px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .tx-head h2 {
        font-size: 18px;
      }

      .tx-sub {
        margin-top: 2px;
        font-size: 13px;
        color: var(--ml-text-500);
      }

      .tx-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .tx-item {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 14px;
        border-radius: 12px;
        border: 1px solid var(--ml-border);
      }

      .tx-icon {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .tx-icon.is-credit {
        background: var(--ml-success-bg);
        color: var(--ml-success-text);
      }

      .tx-icon.is-debit {
        background: var(--ml-bg-subtle);
        color: var(--ml-navy-900);
      }

      .tx-body {
        flex: 1;
        min-width: 0;
      }

      .tx-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .tx-amount {
        font-family: var(--ml-font-mono);
        font-weight: 700;
        font-size: 14.5px;
      }

      .tx-amount.credit {
        color: var(--ml-success-text);
      }

      .tx-meta {
        margin-top: 6px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        font-size: 12px;
        color: var(--ml-text-500);
      }

      @media (max-width: 960px) {
        .wallet-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class WalletComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly walletService = inject(WalletService);
  readonly sessionStore = inject(SessionStoreService);
  private readonly toast = inject(ToastService);

  readonly presets = [100, 250, 500, 1000, 2000];

  readonly loading = signal(true);
  readonly balance = signal<number | null>(null);
  readonly balanceMessage = signal('');
  readonly balanceError = signal<string | null>(null);

  readonly toppingUp = signal(false);
  readonly topupError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    amount: [500, [Validators.required, Validators.min(1), Validators.max(10000)]],
  });

  ngOnInit(): void {
    this.loadBalance();
  }

  loadBalance(): void {
    this.loading.set(true);
    this.balanceError.set(null);

    this.walletService.getBalance().subscribe({
      next: (res) => {
        this.loading.set(false);
        this.balance.set(res.balance);
        this.balanceMessage.set(res.message);
      },
      error: (err) => {
        this.loading.set(false);
        this.balanceError.set(parseApiError(err).message);
      },
    });
  }

  isAmountInvalid(): boolean {
    const c = this.form.controls.amount;
    return c.invalid && (c.dirty || c.touched);
  }

  submitTopUp(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const amount = Number(this.form.controls.amount.value);
    this.toppingUp.set(true);
    this.topupError.set(null);

    this.walletService.topUp(amount).subscribe({
      next: (res) => {
        this.toppingUp.set(false);
        this.balance.set(res.balance);
        this.balanceMessage.set(res.message);
        this.balanceError.set(null);
        this.sessionStore.recordWalletTopUp(amount, res.balance, res.message);
        this.toast.success('Demo Top-Up Successful', `New wallet balance: ₹${res.balance.toFixed(2)}`);
      },
      error: (err) => {
        this.toppingUp.set(false);
        const msg = parseApiError(err).message;
        this.topupError.set(msg);
        this.toast.error('Top-Up Failed', msg);
      },
    });
  }
}
