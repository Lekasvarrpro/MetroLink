import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  LucideArrowRight,
  LucideCheck,
  LucideCircleCheck,
  LucideCircleX,
  LucideCopy,
  LucideInfo,
  LucideRoute,
  LucideScanLine,
} from '@lucide/angular';
import { SessionStoreService } from '../../core/services/session-store.service';
import { TicketService } from '../../core/services/ticket.service';
import { ToastService } from '../../core/services/toast.service';
import { parseApiError } from '../../core/services/api-error.util';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { QrCodeDisplayComponent } from '../../shared/components/qr-code-display/qr-code-display.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { SessionJourneyRecord, TapInResponse, TapOutResponse } from '../../shared/models/api.models';

@Component({
  selector: 'app-tickets',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    CurrencyPipe,
    DatePipe,
    QrCodeDisplayComponent,
    StatusBadgeComponent,
    EmptyStateComponent,
    LucideScanLine,
    LucideRoute,
    LucideArrowRight,
    LucideCopy,
    LucideCheck,
    LucideCircleCheck,
    LucideCircleX,
    LucideInfo,
  ],
  template: `
    <div class="tickets-page ml-page-enter">
      <div class="page-head">
        <div>
          <span class="page-kicker">Contactless Gate Pass</span>
          <h1>QR Tickets &amp; Gate Validation</h1>
          <p class="page-sub">
            Inspect active QR tickets issued during your session and execute Tap-In / Tap-Out gate calls.
          </p>
        </div>

        <a routerLink="/app/planner" class="ml-btn ml-btn-primary">
          <svg lucideRoute [size]="16"></svg>
          <span>Issue New Ticket</span>
        </a>
      </div>

      <!-- Manual Gate Token Card -->
      <section class="ml-card gate-card">
        <div class="gate-head">
          <div class="gate-icon"><svg lucideScanLine [size]="20"></svg></div>
          <div>
            <h2>Direct QR Gate Validation</h2>
            <p>
              Enter or paste any real backend-issued QR token to call <code>/api/Tickets/tap-in</code> or
              <code>/api/Tickets/tap-out</code> directly.
            </p>
          </div>
        </div>

        <div class="gate-form">
          <input
            type="text"
            class="ml-input ml-mono"
            [ngModel]="manualToken()"
            (ngModelChange)="manualToken.set($event)"
            placeholder="Paste 64-character QR token from Journey API..."
            aria-label="QR ticket token"
          />

          <div class="gate-buttons">
            <button
              type="button"
              class="ml-btn ml-btn-secondary"
              (click)="triggerTapIn(manualToken())"
              [disabled]="gateBusy() || !manualToken().trim()"
            >
              <span>Tap-In (Entry Gate)</span>
            </button>

            <button
              type="button"
              class="ml-btn ml-btn-accent"
              (click)="triggerTapOut(manualToken())"
              [disabled]="gateBusy() || !manualToken().trim()"
            >
              <span>Tap-Out (Exit Gate)</span>
            </button>
          </div>
        </div>

        @if (gateError()) {
          <div class="ml-alert ml-alert-danger gate-alert" role="alert">
            <svg lucideCircleX [size]="18"></svg>
            <div>{{ gateError() }}</div>
          </div>
        }

        @if (lastTapIn(); as entry) {
          <div class="ml-alert ml-alert-info gate-alert">
            <svg lucideCircleCheck [size]="18"></svg>
            <div>
              <strong>{{ entry.message }}</strong> — Journey #{{ entry.journeyId }} is
              <strong>{{ entry.journeyStatus }}</strong> (Entered: {{ entry.entryTime | date: 'medium' }}).
            </div>
          </div>
        }

        @if (lastTapOut(); as exit) {
          <div class="ml-alert ml-alert-success gate-alert">
            <svg lucideCircleCheck [size]="18"></svg>
            <div>
              <strong>{{ exit.message }}</strong> — Journey #{{ exit.journeyId }}
              <strong>{{ exit.journeyStatus }}</strong> · Fare Deducted:
              <strong>{{ exit.fareDeducted | currency: 'INR' : 'symbol' : '1.2-2' }}</strong> ·
              Remaining Wallet Balance:
              <strong>{{ exit.remainingBalance | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
              (Completed: {{ exit.completedAt | date: 'medium' }}).
            </div>
          </div>
        }
      </section>

      <!-- Tickets List + Detail -->
      @if (tickets().length === 0) {
        <app-empty-state
          title="No tickets in your current session"
          description="MetroLink issues a cryptographic QR ticket when you confirm a ride in the Journey Planner. (Note: the backend API does not expose a GET /api/Tickets list endpoint.)"
        >
          <a routerLink="/app/planner" class="ml-btn ml-btn-primary ml-btn-sm">
            <span>Open Journey Planner</span>
            <svg lucideArrowRight [size]="15"></svg>
          </a>
        </app-empty-state>
      } @else {
        <div class="tickets-layout">
          <div class="ticket-list">
            @for (t of tickets(); track t.ticketId) {
              <article
                class="ml-card ml-card-interactive ticket-row-card"
                [class.is-selected]="activeTicket()?.ticketId === t.ticketId"
                (click)="selectTicket(t)"
              >
                <div class="t-row-top">
                  <span class="t-id">Ticket #{{ t.ticketId }} · Journey #{{ t.journeyId }}</span>
                  <div class="t-badges">
                    <app-status-badge [status]="t.ticketStatus" />
                    <app-status-badge [status]="t.journeyStatus" />
                  </div>
                </div>

                <div class="t-route">{{ t.originName }} → {{ t.destinationName }}</div>

                <div class="t-row-foot">
                  <span>Fare: {{ t.fare.finalFare | currency: 'INR' : 'symbol' : '1.2-2' }}</span>
                  <span>Expires {{ t.expiresAt | date: 'short' }}</span>
                </div>
              </article>
            }
          </div>

          @if (activeTicket(); as selected) {
            <aside class="ml-card ticket-detail-card">
              <div class="td-head">
                <div>
                  <span class="page-kicker">Ticket #{{ selected.ticketId }}</span>
                  <h2>{{ selected.originName }} → {{ selected.destinationName }}</h2>
                </div>
                <div class="t-badges">
                  <app-status-badge [status]="selected.ticketStatus" />
                  <app-status-badge [status]="selected.journeyStatus" />
                </div>
              </div>

              <div class="td-qr-wrap">
                <app-qr-code-display [token]="selected.qrToken" [size]="192" />

                <div class="token-copy-box">
                  <code class="ml-mono token-str">{{ selected.qrToken }}</code>
                  <button
                    type="button"
                    class="ml-btn ml-btn-ghost ml-btn-sm"
                    (click)="copyToken(selected.qrToken)"
                    aria-label="Copy QR token"
                  >
                    @if (copiedId() === selected.ticketId) {
                      <svg lucideCheck [size]="15"></svg>
                    } @else {
                      <svg lucideCopy [size]="15"></svg>
                    }
                  </button>
                </div>
              </div>

              <dl class="td-specs">
                <div class="spec-row">
                  <dt>Journey ID</dt>
                  <dd class="ml-mono">#{{ selected.journeyId }}</dd>
                </div>
                <div class="spec-row">
                  <dt>Distance</dt>
                  <dd>{{ selected.distanceKm }} km</dd>
                </div>
                <div class="spec-row">
                  <dt>Final Fare</dt>
                  <dd>{{ selected.fare.finalFare | currency: 'INR' : 'symbol' : '1.2-2' }}</dd>
                </div>
                <div class="spec-row">
                  <dt>Expires At</dt>
                  <dd>{{ selected.expiresAt | date: 'medium' }}</dd>
                </div>
                @if (selected.entryTime) {
                  <div class="spec-row">
                    <dt>Gate Entry</dt>
                    <dd>{{ selected.entryTime | date: 'medium' }}</dd>
                  </div>
                }
                @if (selected.completedAt) {
                  <div class="spec-row">
                    <dt>Gate Exit</dt>
                    <dd>{{ selected.completedAt | date: 'medium' }}</dd>
                  </div>
                }
              </dl>

              <div class="td-actions">
                <button
                  type="button"
                  class="ml-btn ml-btn-primary"
                  (click)="triggerTapIn(selected.qrToken)"
                  [disabled]="gateBusy() || selected.journeyStatus !== 'Planned' || selected.ticketStatus !== 'Active'"
                >
                  <span>Tap-In at Entry Gate</span>
                </button>

                <button
                  type="button"
                  class="ml-btn ml-btn-accent"
                  (click)="triggerTapOut(selected.qrToken)"
                  [disabled]="gateBusy() || selected.journeyStatus !== 'InProgress' || selected.ticketStatus !== 'Active'"
                >
                  <span>Tap-Out at Exit Gate</span>
                </button>
              </div>

              @if (selected.journeyStatus === 'Planned') {
                <div class="ml-alert ml-alert-info td-note">
                  <svg lucideInfo [size]="17"></svg>
                  <span>Tap-In first to enter the transit gate, then Tap-Out at destination to settle the fare from your wallet.</span>
                </div>
              }
            </aside>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .tickets-page {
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

      .gate-card {
        padding: 22px;
      }

      .gate-head {
        display: flex;
        align-items: flex-start;
        gap: 14px;
      }

      .gate-icon {
        width: 42px;
        height: 42px;
        border-radius: 11px;
        background: var(--ml-cyan-50);
        color: var(--ml-cyan-600);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .gate-head h2 {
        font-size: 17px;
      }

      .gate-head p {
        margin-top: 2px;
        font-size: 13px;
        color: var(--ml-text-500);
      }

      .gate-form {
        margin-top: 16px;
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
      }

      .gate-form .ml-input {
        flex: 1;
        min-width: 240px;
      }

      .gate-buttons {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }

      .gate-alert {
        margin-top: 14px;
      }

      .tickets-layout {
        display: grid;
        grid-template-columns: 1fr 420px;
        gap: 20px;
        align-items: start;
      }

      .ticket-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .ticket-row-card {
        padding: 18px 20px;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .ticket-row-card.is-selected {
        border-color: var(--ml-blue-500);
        box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
      }

      .t-row-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }

      .t-id {
        font-size: 12.5px;
        font-weight: 600;
        color: var(--ml-text-500);
      }

      .t-badges {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }

      .t-route {
        font-family: var(--ml-font-display);
        font-size: 17px;
        font-weight: 700;
      }

      .t-row-foot {
        display: flex;
        justify-content: space-between;
        font-size: 12.5px;
        color: var(--ml-text-500);
      }

      .ticket-detail-card {
        padding: 24px;
        position: sticky;
        top: 90px;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }

      .td-head {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .td-head h2 {
        font-size: 19px;
      }

      .td-qr-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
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

      .td-specs {
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 9px;
        padding-top: 14px;
        border-top: 1px solid var(--ml-border);
      }

      .spec-row {
        display: flex;
        justify-content: space-between;
        font-size: 13.5px;
      }

      .spec-row dt {
        color: var(--ml-text-500);
      }

      .spec-row dd {
        margin: 0;
        font-weight: 600;
        color: var(--ml-text-900);
      }

      .td-actions {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }

      .td-note {
        font-size: 12.5px;
      }

      @media (max-width: 1024px) {
        .tickets-layout {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 560px) {
        .td-actions {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class TicketsComponent {
  readonly sessionStore = inject(SessionStoreService);
  private readonly ticketService = inject(TicketService);
  private readonly toast = inject(ToastService);

  readonly tickets = this.sessionStore.journeys;
  readonly selectedTicketId = signal<number | null>(null);
  readonly manualToken = signal('');
  readonly gateBusy = signal(false);
  readonly gateError = signal<string | null>(null);
  readonly lastTapIn = signal<TapInResponse | null>(null);
  readonly lastTapOut = signal<TapOutResponse | null>(null);
  readonly copiedId = signal<number | null>(null);

  readonly activeTicket = computed<SessionJourneyRecord | null>(() => {
    const list = this.tickets();
    if (list.length === 0) return null;
    const id = this.selectedTicketId();
    return list.find((t) => t.ticketId === id) ?? list[0];
  });

  selectTicket(ticket: SessionJourneyRecord): void {
    this.selectedTicketId.set(ticket.ticketId);
    this.manualToken.set(ticket.qrToken);
  }

  triggerTapIn(rawToken: string): void {
    const token = rawToken.trim();
    if (!token) return;

    this.gateBusy.set(true);
    this.gateError.set(null);
    this.lastTapOut.set(null);

    this.ticketService.tapIn(token).subscribe({
      next: (res) => {
        this.gateBusy.set(false);
        this.lastTapIn.set(res);
        this.sessionStore.recordTapIn(token, res);
        this.toast.success('Tap-In Successful', res.message);
      },
      error: (err) => {
        this.gateBusy.set(false);
        const msg = parseApiError(err).message;
        this.gateError.set(msg);
        this.toast.error('Tap-In Failed', msg);
      },
    });
  }

  triggerTapOut(rawToken: string): void {
    const token = rawToken.trim();
    if (!token) return;

    this.gateBusy.set(true);
    this.gateError.set(null);
    this.lastTapIn.set(null);

    this.ticketService.tapOut(token).subscribe({
      next: (res) => {
        this.gateBusy.set(false);
        this.lastTapOut.set(res);
        this.sessionStore.recordTapOut(token, res);
        this.toast.success(
          'Tap-Out Completed',
          `Fare ₹${res.fareDeducted.toFixed(2)} deducted. Remaining balance: ₹${res.remainingBalance.toFixed(2)}.`,
        );
      },
      error: (err) => {
        this.gateBusy.set(false);
        const msg = parseApiError(err).message;
        this.gateError.set(msg);
        this.toast.error('Tap-Out Failed', msg);
      },
    });
  }

  copyToken(token: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      const targetId = this.activeTicket()?.ticketId ?? null;
      void navigator.clipboard.writeText(token).then(() => {
        this.copiedId.set(targetId);
        setTimeout(() => this.copiedId.set(null), 1800);
      });
    }
  }
}
