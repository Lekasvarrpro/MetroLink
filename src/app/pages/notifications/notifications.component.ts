import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  LucideBell,
  LucideCheckCheck,
  LucideInfo,
} from '@lucide/angular';
import { SessionStoreService } from '../../core/services/session-store.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [DatePipe, EmptyStateComponent, LucideBell, LucideCheckCheck, LucideInfo],
  template: `
    <div class="notif-page ml-page-enter">
      <div class="page-head">
        <div>
          <span class="page-kicker">Event Feed</span>
          <h1>Notifications</h1>
          <p class="page-sub">
            Activity notifications generated during your authenticated MetroLink session.
          </p>
        </div>

        <div class="head-actions">
          <button
            type="button"
            class="ml-btn ml-btn-secondary ml-btn-sm"
            (click)="sessionStore.markAllNotificationsRead()"
            [disabled]="sessionStore.unreadNotificationsCount() === 0"
          >
            <svg lucideCheckCheck [size]="15"></svg>
            <span>Mark All Read</span>
          </button>

          <button
            type="button"
            class="ml-btn ml-btn-ghost ml-btn-sm"
            (click)="sessionStore.clearNotifications()"
            [disabled]="sessionStore.notifications().length === 0"
          >
            <span>Clear Feed</span>
          </button>
        </div>
      </div>

      <div class="ml-alert ml-alert-info">
        <svg lucideInfo [size]="18"></svg>
        <div>
          The MetroLink backend currently logs server-side domain events (<code>FareCalculatedEvent</code>, <code>JourneyCompletedEvent</code>) and dispatches email/SMS notifications via internal services without exposing a <code>GET /api/Notifications</code> endpoint. Events below reflect real API actions performed in this session.
        </div>
      </div>

      @if (sessionStore.notifications().length === 0) {
        <app-empty-state
          title="No notifications in this session"
          description="When you confirm a journey, tap in/out at a gate, or top up your wallet, notifications will appear here."
        />
      } @else {
        <div class="notif-list">
          @for (item of sessionStore.notifications(); track item.id) {
            <article
              class="ml-card notif-card"
              [class.is-unread]="!item.read"
              (click)="sessionStore.markNotificationRead(item.id)"
            >
              <div class="n-icon">
                <svg lucideBell [size]="17"></svg>
              </div>
              <div class="n-body">
                <div class="n-top">
                  <h3>{{ item.title }}</h3>
                  <span class="n-time">{{ item.timestamp | date: 'medium' }}</span>
                </div>
                <p>{{ item.message }}</p>
              </div>
              @if (!item.read) {
                <span class="unread-pill">New</span>
              }
            </article>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .notif-page {
        display: flex;
        flex-direction: column;
        gap: 20px;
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

      .head-actions {
        display: flex;
        gap: 10px;
      }

      .notif-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .notif-card {
        padding: 16px 18px;
        display: flex;
        align-items: flex-start;
        gap: 14px;
        cursor: pointer;
      }

      .notif-card.is-unread {
        border-color: #7dd3fc;
        background: #f0f9ff;
      }

      .n-icon {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: var(--ml-surface-muted);
        color: var(--ml-navy-900);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .n-body {
        flex: 1;
      }

      .n-top {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }

      .n-top h3 {
        font-size: 15px;
      }

      .n-time {
        font-size: 12px;
        color: var(--ml-text-400);
      }

      .n-body p {
        margin-top: 4px;
        font-size: 13.5px;
        color: var(--ml-text-700);
      }

      .unread-pill {
        padding: 2px 9px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        background: var(--ml-cyan-500);
        color: #ffffff;
      }
    `,
  ],
})
export class NotificationsComponent {
  readonly sessionStore = inject(SessionStoreService);
}
