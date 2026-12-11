import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import {
  PlanJourneyResponse,
  SessionJourneyRecord,
  SessionNotificationRecord,
  SessionTransactionRecord,
  Station,
  TapInResponse,
  TapOutResponse,
} from '../../shared/models/api.models';
import { AuthService } from './auth.service';

interface UserSessionSnapshot {
  journeys: SessionJourneyRecord[];
  transactions: SessionTransactionRecord[];
  notifications: SessionNotificationRecord[];
}

const EMPTY_SNAPSHOT: UserSessionSnapshot = {
  journeys: [],
  transactions: [],
  notifications: [],
};

@Injectable({ providedIn: 'root' })
export class SessionStoreService {
  private readonly auth = inject(AuthService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly _snapshot = signal<UserSessionSnapshot>(EMPTY_SNAPSHOT);

  readonly journeys = computed(() => this._snapshot().journeys);
  readonly transactions = computed(() => this._snapshot().transactions);
  readonly notifications = computed(() => this._snapshot().notifications);

  readonly activeTickets = computed(() =>
    this._snapshot().journeys.filter((j) => j.ticketStatus === 'Active'),
  );

  readonly unreadNotificationsCount = computed(
    () => this._snapshot().notifications.filter((n) => !n.read).length,
  );

  readonly estimatedDailySpending = computed(() => {
    const today = new Date().toISOString().slice(0, 10);
    return this._snapshot().journeys
      .filter((j) => j.journeyStatus === 'Completed' && j.createdAt.slice(0, 10) === today)
      .reduce((acc, j) => acc + j.fare.finalFare, 0);
  });

  constructor() {
    effect(() => {
      const user = this.auth.user();
      if (!user?.userId) {
        this._snapshot.set(EMPTY_SNAPSHOT);
        return;
      }
      this._snapshot.set(this.loadForUser(user.userId));
    });
  }

  recordPlannedJourney(
    response: PlanJourneyResponse,
    params: {
      origin: Station;
      destination: Station;
      operatorId: number;
      distanceKm: number;
      isTransfer: boolean;
    },
  ): void {
    const record: SessionJourneyRecord = {
      journeyId: response.journeyId,
      originStationId: params.origin.id,
      destinationStationId: params.destination.id,
      originName: response.origin || params.origin.name,
      destinationName: response.destination || params.destination.name,
      operatorId: params.operatorId,
      distanceKm: params.distanceKm,
      isTransfer: params.isTransfer,
      fare: response.fare,
      ticketId: response.ticket.id,
      qrToken: response.ticket.qrToken,
      ticketStatus: response.ticket.status,
      journeyStatus: 'Planned',
      expiresAt: response.ticket.expiresAt,
      createdAt: new Date().toISOString(),
    };

    this.updateSnapshot((prev) => ({
      ...prev,
      journeys: [record, ...prev.journeys],
      notifications: [
        this.makeNotification(
          'Ticket Issued',
          `Journey #${response.journeyId} (${record.originName} → ${record.destinationName}) is ready. Fare: ₹${response.fare.finalFare.toFixed(2)}.`,
          'ticket',
          'success',
        ),
        ...prev.notifications,
      ],
    }));
  }

  recordTapIn(qrToken: string, response: TapInResponse): void {
    this.updateSnapshot((prev) => ({
      ...prev,
      journeys: prev.journeys.map((j) =>
        j.qrToken === qrToken || j.journeyId === response.journeyId
          ? {
              ...j,
              ticketStatus: response.ticketStatus,
              journeyStatus: response.journeyStatus,
              entryTime: response.entryTime,
            }
          : j,
      ),
      notifications: [
        this.makeNotification(
          'Gate Entry Recorded',
          `Journey #${response.journeyId} is now ${response.journeyStatus}.`,
          'journey',
          'info',
        ),
        ...prev.notifications,
      ],
    }));
  }

  recordTapOut(qrToken: string, response: TapOutResponse): void {
    const tx: SessionTransactionRecord = {
      id: `debit-${response.journeyId}-${Date.now()}`,
      type: 'Debit',
      amount: response.fareDeducted,
      balanceAfter: response.remainingBalance,
      description: `MetroLink journey fare (Journey #${response.journeyId})`,
      reference: `JOURNEY-${response.journeyId}`,
      timestamp: response.completedAt || new Date().toISOString(),
    };

    this.updateSnapshot((prev) => ({
      ...prev,
      journeys: prev.journeys.map((j) =>
        j.qrToken === qrToken || j.journeyId === response.journeyId
          ? {
              ...j,
              ticketStatus: response.ticketStatus,
              journeyStatus: response.journeyStatus,
              completedAt: response.completedAt,
            }
          : j,
      ),
      transactions: [tx, ...prev.transactions],
      notifications: [
        this.makeNotification(
          'Journey Completed',
          `Gate exit successful for Journey #${response.journeyId}. ₹${response.fareDeducted.toFixed(2)} deducted; remaining balance ₹${response.remainingBalance.toFixed(2)}.`,
          'journey',
          'success',
        ),
        ...prev.notifications,
      ],
    }));
  }

  recordWalletTopUp(amount: number, balanceAfter: number, serverMessage: string): void {
    const tx: SessionTransactionRecord = {
      id: `credit-${Date.now()}`,
      type: 'Credit',
      amount,
      balanceAfter,
      description: serverMessage || 'Demo wallet top-up',
      reference: `TOPUP-SESSION-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };

    this.updateSnapshot((prev) => ({
      ...prev,
      transactions: [tx, ...prev.transactions],
      notifications: [
        this.makeNotification(
          'Wallet Topped Up',
          `Added ₹${amount.toFixed(2)} (Demo). Updated balance: ₹${balanceAfter.toFixed(2)}.`,
          'wallet',
          'success',
        ),
        ...prev.notifications,
      ],
    }));
  }

  addNotification(
    title: string,
    message: string,
    category: SessionNotificationRecord['category'],
    severity: SessionNotificationRecord['severity'] = 'info',
  ): void {
    this.updateSnapshot((prev) => ({
      ...prev,
      notifications: [this.makeNotification(title, message, category, severity), ...prev.notifications],
    }));
  }

  markAllNotificationsRead(): void {
    this.updateSnapshot((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }

  markNotificationRead(id: string): void {
    this.updateSnapshot((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }

  clearNotifications(): void {
    this.updateSnapshot((prev) => ({
      ...prev,
      notifications: [],
    }));
  }

  private makeNotification(
    title: string,
    message: string,
    category: SessionNotificationRecord['category'],
    severity: SessionNotificationRecord['severity'],
  ): SessionNotificationRecord {
    return {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      message,
      category,
      severity,
      timestamp: new Date().toISOString(),
      read: false,
    };
  }

  private updateSnapshot(updater: (prev: UserSessionSnapshot) => UserSessionSnapshot): void {
    const next = updater(this._snapshot());
    this._snapshot.set(next);
    const userId = this.auth.user()?.userId;
    if (userId && this.isBrowser) {
      try {
        localStorage.setItem(this.storageKey(userId), JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
    }
  }

  private loadForUser(userId: string): UserSessionSnapshot {
    if (!this.isBrowser) return EMPTY_SNAPSHOT;
    try {
      const raw = localStorage.getItem(this.storageKey(userId));
      if (!raw) return EMPTY_SNAPSHOT;
      const parsed = JSON.parse(raw) as Partial<UserSessionSnapshot>;
      return {
        journeys: Array.isArray(parsed.journeys) ? parsed.journeys : [],
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      };
    } catch {
      return EMPTY_SNAPSHOT;
    }
  }

  private storageKey(userId: string): string {
    return `metrolink_session_${userId}`;
  }
}
