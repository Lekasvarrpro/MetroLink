import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideArrowDownLeft,
  LucideArrowRight,
  LucideArrowUpRight,
  LucideBell,
  LucideCalculator,
  LucideCircleCheck,
  LucideCircleX,
  LucideMapPin,
  LucidePlus,
  LucideQrCode,
  LucideRefreshCw,
  LucideRoute,
  LucideTicket,
  LucideTrendingUp,
} from '@lucide/angular';
import { AuthService } from '../../core/services/auth.service';
import { SessionStoreService } from '../../core/services/session-store.service';
import { StationsService } from '../../core/services/stations.service';
import { WalletService } from '../../core/services/wallet.service';
import { parseApiError } from '../../core/services/api-error.util';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { QrCodeDisplayComponent } from '../../shared/components/qr-code-display/qr-code-display.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe,
    StatusBadgeComponent,
    QrCodeDisplayComponent,
    EmptyStateComponent,
    LucideTicket,
    LucideRoute,
    LucideMapPin,
    LucideCalculator,
    LucideBell,
    LucidePlus,
    LucideArrowRight,
    LucideRefreshCw,
    LucideTrendingUp,
    LucideCircleX,
    LucideCircleCheck,
    LucideQrCode,
    LucideArrowUpRight,
    LucideArrowDownLeft,
  ],
  template: `
    <div class="dash-page ml-page-enter">
      <!-- Welcome Hero Banner -->
      <section class="dash-hero">
        <div class="dash-hero-copy">
          <span class="dash-kicker">Passenger Overview</span>
          <h1>Welcome back, {{ auth.user()?.fullName || 'Passenger' }}</h1>
          <p>
            Manage your MetroLink wallet, active QR passes, station connections, and daily fare savings in one place.
          </p>
        </div>
        <div class="dash-hero-actions">
          <a routerLink="/app/planner" class="ml-btn ml-btn-accent">
            <svg lucideRoute [size]="17"></svg>
            <span>Plan New Journey</span>
          </a>
          <a routerLink="/app/wallet" class="ml-btn ml-btn-secondary dash-hero-btn">
            <svg lucidePlus [size]="17"></svg>
            <span>Top Up Wallet</span>
          </a>
        </div>
      </section>

      <!-- KPI Cards -->
      <section class="kpi-grid">
        <div class="ml-card kpi-card kpi-wallet">
          <div class="kpi-top">
            <span class="kpi-label">Wallet Balance</span>
            <button
              type="button"
              class="kpi-refresh"
              (click)="loadWallet()"
              [disabled]="walletLoading()"
              aria-label="Refresh wallet balance"
            >
              <svg lucideRefreshCw [size]="15" [class.ml-spin]="walletLoading()"></svg>
            </button>
          </div>

          @if (walletLoading()) {
            <div class="ml-skeleton kpi-skel"></div>
            <div class="ml-skeleton kpi-skel-sm"></div>
          } @else if (walletError()) {
            <div class="kpi-err">
              <svg lucideCircleX [size]="16"></svg>
              <span>{{ walletError() }}</span>
            </div>
          } @else {
            <div class="kpi-value">{{ walletBalance() | currency: 'INR' : 'symbol' : '1.2-2' }}</div>
            <div class="kpi-meta">Live balance from MetroLink Wallet API</div>
          }
        </div>

        <div class="ml-card kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Active QR Tickets</span>
            <span class="kpi-icon-box icon-cyan"><svg lucideTicket [size]="17"></svg></span>
          </div>
          <div class="kpi-value">{{ sessionStore.activeTickets().length }}</div>
          <div class="kpi-meta">Ready for contactless gate tap-in / tap-out</div>
        </div>

        <div class="ml-card kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Completed Journeys</span>
            <span class="kpi-icon-box icon-emerald"><svg lucideCircleCheck [size]="17"></svg></span>
          </div>
          <div class="kpi-value">{{ completedCount() }}</div>
          <div class="kpi-meta">Recorded in current passenger session</div>
        </div>

        <div class="ml-card kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Transit Stations</span>
            <span class="kpi-icon-box icon-blue"><svg lucideMapPin [size]="17"></svg></span>
          </div>
          @if (stationsLoading()) {
            <div class="ml-skeleton kpi-skel"></div>
          } @else {
            <div class="kpi-value">{{ stationsCount() }}</div>
          }
          <div class="kpi-meta">
            {{ stationsError() ? 'Stations API unavailable' : 'Available across Metro & Bus lines' }}
          </div>
        </div>
      </section>

      <!-- Quick Actions -->
      <section class="quick-grid">
        <a routerLink="/app/planner" class="ml-card ml-card-interactive quick-card">
          <div class="quick-icon q-blue"><svg lucideRoute [size]="20"></svg></div>
          <div class="quick-copy">
            <h3>Plan Journey</h3>
            <p>Select stations &amp; issue QR pass</p>
          </div>
          <svg lucideArrowRight [size]="16" class="quick-arrow"></svg>
        </a>

        <a routerLink="/app/tickets" class="ml-card ml-card-interactive quick-card">
          <div class="quick-icon q-cyan"><svg lucideQrCode [size]="20"></svg></div>
          <div class="quick-copy">
            <h3>Gate Tap-In / Out</h3>
            <p>Scan or validate QR tickets</p>
          </div>
          <svg lucideArrowRight [size]="16" class="quick-arrow"></svg>
        </a>

        <a routerLink="/app/stations" class="ml-card ml-card-interactive quick-card">
          <div class="quick-icon q-navy"><svg lucideMapPin [size]="20"></svg></div>
          <div class="quick-copy">
            <h3>Station Directory</h3>
            <p>Search corridors &amp; codes</p>
          </div>
          <svg lucideArrowRight [size]="16" class="quick-arrow"></svg>
        </a>

        <a routerLink="/app/fare" class="ml-card ml-card-interactive quick-card">
          <div class="quick-icon q-emerald"><svg lucideCalculator [size]="20"></svg></div>
          <div class="quick-copy">
            <h3>Fare Estimator</h3>
            <p>Inspect caps &amp; discounts</p>
          </div>
          <svg lucideArrowRight [size]="16" class="quick-arrow"></svg>
        </a>
      </section>

      <!-- Main 2-Column Content -->
      <div class="dash-columns">
        <!-- Left: Active Ticket + Recent Journeys -->
        <div class="dash-col">
          <section class="ml-card panel">
            <div class="panel-head">
              <div>
                <h2>Active QR Ticket</h2>
                <p class="panel-sub">Your latest active pass issued by the Journey API</p>
              </div>
              <a routerLink="/app/tickets" class="panel-link">All Tickets</a>
            </div>

            @if (latestActiveTicket(); as ticket) {
              <div class="active-ticket-box">
                <app-qr-code-display [token]="ticket.qrToken" [size]="148" />
                <div class="ticket-meta">
                  <div class="ticket-badges">
                    <app-status-badge [status]="ticket.ticketStatus" />
                    <app-status-badge [status]="ticket.journeyStatus" />
                  </div>
                  <div class="ticket-route">{{ ticket.originName }} → {{ ticket.destinationName }}</div>
                  <div class="ticket-details">
                    <span>Journey #{{ ticket.journeyId }}</span>
                    <span>Fare: {{ ticket.fare.finalFare | currency: 'INR' : 'symbol' : '1.2-2' }}</span>
                    <span>Expires: {{ ticket.expiresAt | date: 'short' }}</span>
                  </div>
                  <a routerLink="/app/tickets" class="ml-btn ml-btn-primary ml-btn-sm">
                    <span>Open Gate Controls</span>
                    <svg lucideArrowRight [size]="15"></svg>
                  </a>
                </div>
              </div>
            } @else {
              <app-empty-state
                title="No active QR tickets"
                description="Plan a journey to generate a live cryptographic QR ticket from the MetroLink backend."
              >
                <a routerLink="/app/planner" class="ml-btn ml-btn-primary ml-btn-sm">Plan a Journey</a>
              </app-empty-state>
            }
          </section>

          <section class="ml-card panel">
            <div class="panel-head">
              <div>
                <h2>Recent Journeys</h2>
                <p class="panel-sub">Journeys created and updated during your authenticated session</p>
              </div>
              <a routerLink="/app/planner" class="panel-link">New Trip</a>
            </div>

            @if (recentJourneys().length > 0) {
              <div class="ml-table-wrap">
                <table class="ml-table">
                  <thead>
                    <tr>
                      <th>Route</th>
                      <th>Distance</th>
                      <th>Fare</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (j of recentJourneys(); track j.journeyId) {
                      <tr>
                        <td>
                          <strong>{{ j.originName }} → {{ j.destinationName }}</strong>
                          <div class="cell-sub">Journey #{{ j.journeyId }}</div>
                        </td>
                        <td>{{ j.distanceKm }} km</td>
                        <td>{{ j.fare.finalFare | currency: 'INR' : 'symbol' : '1.2-2' }}</td>
                        <td><app-status-badge [status]="j.journeyStatus" /></td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            } @else {
              <app-empty-state
                title="No journeys in this session yet"
                description="Your planned, in-progress, and completed journeys will appear here as you use MetroLink. (Note: the backend API does not expose a historical GET /api/Journeys endpoint.)"
              />
            }
          </section>
        </div>

        <!-- Right: Recent Transactions + Notifications -->
        <div class="dash-col">
          <section class="ml-card panel">
            <div class="panel-head">
              <div>
                <h2>Recent Transactions</h2>
                <p class="panel-sub">Session credits &amp; tap-out fare deductions</p>
              </div>
              <a routerLink="/app/wallet" class="panel-link">Wallet</a>
            </div>

            @if (recentTransactions().length > 0) {
              <div class="tx-list">
                @for (tx of recentTransactions(); track tx.id) {
                  <div class="tx-row">
                    <div class="tx-icon" [class.tx-credit]="tx.type === 'Credit'" [class.tx-debit]="tx.type === 'Debit'">
                      @if (tx.type === 'Credit') {
                        <svg lucideArrowDownLeft [size]="16"></svg>
                      } @else {
                        <svg lucideArrowUpRight [size]="16"></svg>
                      }
                    </div>
                    <div class="tx-info">
                      <div class="tx-desc">{{ tx.description }}</div>
                      <div class="tx-time">{{ tx.timestamp | date: 'short' }}</div>
                    </div>
                    <div class="tx-amt" [class.amt-credit]="tx.type === 'Credit'">
                      {{ tx.type === 'Credit' ? '+' : '-' }}{{ tx.amount | currency: 'INR' : 'symbol' : '1.2-2' }}
                    </div>
                  </div>
                }
              </div>
            } @else {
              <app-empty-state
                title="No transactions recorded yet"
                description="Wallet top-ups and journey tap-out debits executed in this session will appear here."
              >
                <a routerLink="/app/wallet" class="ml-btn ml-btn-secondary ml-btn-sm">Manage Wallet</a>
              </app-empty-state>
            }
          </section>

          <section class="ml-card panel">
            <div class="panel-head">
              <div>
                <h2>Notifications</h2>
                <p class="panel-sub">Real-time activity updates from your session</p>
              </div>
              <a routerLink="/app/notifications" class="panel-link">View All</a>
            </div>

            @if (recentNotifications().length > 0) {
              <div class="notif-list">
                @for (n of recentNotifications(); track n.id) {
                  <div class="notif-row" [class.is-unread]="!n.read">
                    <div class="notif-dot"></div>
                    <div class="notif-body">
                      <div class="notif-title">{{ n.title }}</div>
                      <div class="notif-msg">{{ n.message }}</div>
                      <div class="notif-time">{{ n.timestamp | date: 'short' }}</div>
                    </div>
                  </div>
                }
              </div>
            } @else {
              <div class="notif-empty">
                <svg lucideBell [size]="18"></svg>
                <span>No notifications yet. Events appear as you plan rides, tap gates, or top up.</span>
              </div>
            }
          </section>

          <section class="ml-card panel stat-summary">
            <div class="stat-summary-row">
              <div>
                <span class="kpi-label">Today's Session Spend</span>
                <div class="stat-spend">
                  {{ sessionStore.estimatedDailySpending() | currency: 'INR' : 'symbol' : '1.2-2' }}
                </div>
              </div>
              <span class="kpi-icon-box icon-cyan"><svg lucideTrendingUp [size]="18"></svg></span>
            </div>
            <p class="panel-sub">
              Used automatically to pre-fill Prior Daily Spending in the Journey Planner and Fare Calculator.
            </p>
          </section>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .dash-page {
        display: flex;
        flex-direction: column;
        gap: 24px;
      }

      .dash-hero {
        padding: 28px 32px;
        border-radius: var(--ml-radius-xl);
        background: linear-gradient(135deg, var(--ml-navy-900) 0%, #173463 100%);
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
        flex-wrap: wrap;
        box-shadow: var(--ml-shadow-md);
      }

      .dash-kicker {
        display: inline-block;
        font-size: 11.5px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.09em;
        color: var(--ml-cyan-400);
        margin-bottom: 6px;
      }

      .dash-hero h1 {
        color: #ffffff;
        font-size: clamp(1.45rem, 2.5vw, 1.95rem);
      }

      .dash-hero p {
        margin-top: 6px;
        color: #cbd5e1;
        font-size: 14px;
        max-width: 560px;
      }

      .dash-hero-actions {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }

      .dash-hero-btn {
        background: rgba(255, 255, 255, 0.12);
        color: #ffffff;
        border-color: rgba(255, 255, 255, 0.25);
      }

      .dash-hero-btn:hover {
        background: rgba(255, 255, 255, 0.2);
      }

      .kpi-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;
      }

      .kpi-card {
        padding: 20px;
      }

      .kpi-wallet {
        border-top: 3px solid var(--ml-cyan-500);
      }

      .kpi-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 10px;
      }

      .kpi-label {
        font-size: 12.5px;
        font-weight: 600;
        color: var(--ml-text-500);
      }

      .kpi-refresh {
        background: var(--ml-surface-muted);
        border: 1px solid var(--ml-border);
        border-radius: 8px;
        padding: 6px;
        color: var(--ml-text-700);
        cursor: pointer;
        display: inline-flex;
      }

      .kpi-icon-box {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .icon-cyan {
        background: var(--ml-cyan-50);
        color: var(--ml-cyan-600);
      }
      .icon-emerald {
        background: var(--ml-success-bg);
        color: var(--ml-success-text);
      }
      .icon-blue {
        background: var(--ml-blue-50);
        color: var(--ml-blue-600);
      }

      .kpi-value {
        font-family: var(--ml-font-display);
        font-size: 28px;
        font-weight: 800;
        color: var(--ml-navy-900);
      }

      .kpi-meta {
        margin-top: 4px;
        font-size: 12px;
        color: var(--ml-text-500);
      }

      .kpi-err {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        color: var(--ml-danger-text);
        font-size: 12.5px;
        font-weight: 500;
      }

      .kpi-skel {
        height: 32px;
        width: 120px;
        margin-bottom: 6px;
      }
      .kpi-skel-sm {
        height: 14px;
        width: 160px;
      }

      .quick-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;
      }

      .quick-card {
        padding: 18px;
        display: flex;
        align-items: center;
        gap: 14px;
      }

      .quick-icon {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .q-blue {
        background: var(--ml-blue-50);
        color: var(--ml-blue-600);
      }
      .q-cyan {
        background: var(--ml-cyan-50);
        color: var(--ml-cyan-600);
      }
      .q-navy {
        background: #e2e8f0;
        color: var(--ml-navy-900);
      }
      .q-emerald {
        background: var(--ml-success-bg);
        color: var(--ml-success-text);
      }

      .quick-copy h3 {
        font-size: 14.5px;
      }

      .quick-copy p {
        font-size: 12px;
        color: var(--ml-text-500);
      }

      .quick-arrow {
        margin-left: auto;
        color: var(--ml-text-400);
      }

      .dash-columns {
        display: grid;
        grid-template-columns: 1.2fr 0.8fr;
        gap: 20px;
        align-items: start;
      }

      .dash-col {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .panel {
        padding: 22px;
      }

      .panel-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 18px;
      }

      .panel-head h2 {
        font-size: 17px;
      }

      .panel-sub {
        font-size: 12.5px;
        color: var(--ml-text-500);
        margin-top: 2px;
      }

      .panel-link {
        font-size: 13px;
        font-weight: 600;
        color: var(--ml-blue-600);
        white-space: nowrap;
      }

      .active-ticket-box {
        display: flex;
        align-items: center;
        gap: 20px;
        padding: 16px;
        border-radius: 14px;
        background: var(--ml-surface-muted);
        border: 1px solid var(--ml-border);
        flex-wrap: wrap;
      }

      .ticket-meta {
        flex: 1;
        min-width: 210px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .ticket-badges {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }

      .ticket-route {
        font-family: var(--ml-font-display);
        font-size: 17px;
        font-weight: 700;
      }

      .ticket-details {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        font-size: 12.5px;
        color: var(--ml-text-500);
      }

      .cell-sub {
        font-size: 12px;
        color: var(--ml-text-500);
      }

      .tx-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .tx-row {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid var(--ml-border);
      }

      .tx-icon {
        width: 34px;
        height: 34px;
        border-radius: 9px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .tx-credit {
        background: var(--ml-success-bg);
        color: var(--ml-success-text);
      }

      .tx-debit {
        background: var(--ml-bg-subtle);
        color: var(--ml-navy-900);
      }

      .tx-info {
        flex: 1;
        min-width: 0;
      }

      .tx-desc {
        font-size: 13px;
        font-weight: 600;
        color: var(--ml-text-900);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .tx-time {
        font-size: 11.5px;
        color: var(--ml-text-500);
      }

      .tx-amt {
        font-family: var(--ml-font-mono);
        font-size: 13.5px;
        font-weight: 700;
        color: var(--ml-text-900);
      }

      .tx-amt.amt-credit {
        color: var(--ml-success-text);
      }

      .notif-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .notif-row {
        display: flex;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid var(--ml-border);
      }

      .notif-row.is-unread {
        background: #f0f9ff;
        border-color: #bae6fd;
      }

      .notif-dot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: var(--ml-cyan-500);
        margin-top: 6px;
        flex-shrink: 0;
      }

      .notif-title {
        font-size: 13px;
        font-weight: 700;
      }

      .notif-msg {
        font-size: 12.5px;
        color: var(--ml-text-700);
      }

      .notif-time {
        font-size: 11px;
        color: var(--ml-text-400);
        margin-top: 2px;
      }

      .notif-empty {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 16px;
        border-radius: 10px;
        background: var(--ml-surface-muted);
        color: var(--ml-text-500);
        font-size: 13px;
      }

      .stat-summary-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 6px;
      }

      .stat-spend {
        font-family: var(--ml-font-display);
        font-size: 24px;
        font-weight: 800;
        color: var(--ml-navy-900);
        margin-top: 2px;
      }

      @media (max-width: 1120px) {
        .kpi-grid,
        .quick-grid {
          grid-template-columns: repeat(2, 1fr);
        }

        .dash-columns {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 600px) {
        .kpi-grid,
        .quick-grid {
          grid-template-columns: 1fr;
        }

        .dash-hero {
          padding: 22px;
        }
      }
    `,
  ],
})
export class DashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly sessionStore = inject(SessionStoreService);
  private readonly walletService = inject(WalletService);
  private readonly stationsService = inject(StationsService);

  readonly walletLoading = signal(true);
  readonly walletBalance = signal<number | null>(null);
  readonly walletError = signal<string | null>(null);

  readonly stationsLoading = signal(true);
  readonly stationsCount = signal(0);
  readonly stationsError = signal(false);

  readonly completedCount = computed(
    () => this.sessionStore.journeys().filter((j) => j.journeyStatus === 'Completed').length,
  );
  readonly latestActiveTicket = computed(() => this.sessionStore.activeTickets()[0] ?? null);
  readonly recentJourneys = computed(() => this.sessionStore.journeys().slice(0, 5));
  readonly recentTransactions = computed(() => this.sessionStore.transactions().slice(0, 5));
  readonly recentNotifications = computed(() => this.sessionStore.notifications().slice(0, 4));

  ngOnInit(): void {
    this.loadWallet();
    this.loadStationsCount();
  }

  loadWallet(): void {
    this.walletLoading.set(true);
    this.walletError.set(null);

    this.walletService.getBalance().subscribe({
      next: (res) => {
        this.walletLoading.set(false);
        this.walletBalance.set(res.balance);
      },
      error: (err) => {
        this.walletLoading.set(false);
        this.walletError.set(parseApiError(err).message);
      },
    });
  }

  private loadStationsCount(): void {
    this.stationsLoading.set(true);
    this.stationsError.set(false);
    this.stationsService.getStations().subscribe({
      next: (list) => {
        this.stationsLoading.set(false);
        this.stationsCount.set(list.length);
      },
      error: () => {
        this.stationsLoading.set(false);
        this.stationsError.set(true);
      },
    });
  }
}
