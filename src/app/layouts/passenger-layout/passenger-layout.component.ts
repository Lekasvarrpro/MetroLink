import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  LucideBell,
  LucideCalculator,
  LucideLayoutDashboard,
  LucideLogOut,
  LucideMapPin,
  LucideMenu,
  LucidePlus,
  LucideRoute,
  LucideTicket,
  LucideTrainFront,
  LucideUser,
  LucideWallet,
  LucideX,
} from '@lucide/angular';
import { AuthService } from '../../core/services/auth.service';
import { SessionStoreService } from '../../core/services/session-store.service';

@Component({
  selector: 'app-passenger-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    LucideTrainFront,
    LucideLayoutDashboard,
    LucideMapPin,
    LucideRoute,
    LucideTicket,
    LucideWallet,
    LucideCalculator,
    LucideBell,
    LucideUser,
    LucideLogOut,
    LucideMenu,
    LucideX,
    LucidePlus,
  ],
  template: `
    <div class="app-shell">
      @if (sidebarOpen()) {
        <div class="sidebar-backdrop" (click)="sidebarOpen.set(false)"></div>
      }

      <aside class="sidebar" [class.is-open]="sidebarOpen()">
        <div class="sidebar-head">
          <a routerLink="/" class="sidebar-brand">
            <span class="sidebar-logo">
              <svg lucideTrainFront [size]="20"></svg>
            </span>
            <div class="sidebar-brand-copy">
              <span class="sidebar-title">MetroLink</span>
              <span class="sidebar-sub">Passenger Portal</span>
            </div>
          </a>

          <button
            type="button"
            class="sidebar-close"
            (click)="sidebarOpen.set(false)"
            aria-label="Close sidebar"
          >
            <svg lucideX [size]="18"></svg>
          </button>
        </div>

        <nav class="sidebar-nav" aria-label="Passenger navigation">
          <div class="nav-group-label">Overview</div>
          <a
            routerLink="/app/dashboard"
            routerLinkActive="is-active"
            class="nav-item"
            (click)="sidebarOpen.set(false)"
          >
            <svg lucideLayoutDashboard [size]="18"></svg>
            <span>Dashboard</span>
          </a>

          <div class="nav-group-label">Transit &amp; Ticketing</div>
          <a
            routerLink="/app/planner"
            routerLinkActive="is-active"
            class="nav-item"
            (click)="sidebarOpen.set(false)"
          >
            <svg lucideRoute [size]="18"></svg>
            <span>Journey Planner</span>
          </a>
          <a
            routerLink="/app/tickets"
            routerLinkActive="is-active"
            class="nav-item"
            (click)="sidebarOpen.set(false)"
          >
            <svg lucideTicket [size]="18"></svg>
            <span>QR Tickets</span>
            @if (sessionStore.activeTickets().length > 0) {
              <span class="nav-pill">{{ sessionStore.activeTickets().length }}</span>
            }
          </a>
          <a
            routerLink="/app/stations"
            routerLinkActive="is-active"
            class="nav-item"
            (click)="sidebarOpen.set(false)"
          >
            <svg lucideMapPin [size]="18"></svg>
            <span>Stations</span>
          </a>
          <a
            routerLink="/app/fare"
            routerLinkActive="is-active"
            class="nav-item"
            (click)="sidebarOpen.set(false)"
          >
            <svg lucideCalculator [size]="18"></svg>
            <span>Fare Breakdown</span>
          </a>

          <div class="nav-group-label">Account</div>
          <a
            routerLink="/app/wallet"
            routerLinkActive="is-active"
            class="nav-item"
            (click)="sidebarOpen.set(false)"
          >
            <svg lucideWallet [size]="18"></svg>
            <span>Transit Wallet</span>
          </a>
          <a
            routerLink="/app/notifications"
            routerLinkActive="is-active"
            class="nav-item"
            (click)="sidebarOpen.set(false)"
          >
            <svg lucideBell [size]="18"></svg>
            <span>Notifications</span>
            @if (sessionStore.unreadNotificationsCount() > 0) {
              <span class="nav-pill nav-pill-cyan">{{ sessionStore.unreadNotificationsCount() }}</span>
            }
          </a>
          <a
            routerLink="/app/profile"
            routerLinkActive="is-active"
            class="nav-item"
            (click)="sidebarOpen.set(false)"
          >
            <svg lucideUser [size]="18"></svg>
            <span>Profile</span>
          </a>
        </nav>

        <div class="sidebar-foot">
          <div class="user-card">
            <div class="user-avatar">{{ initials() }}</div>
            <div class="user-meta">
              <div class="user-name">{{ auth.user()?.fullName || 'Passenger' }}</div>
              <div class="user-email">{{ auth.user()?.email || 'Signed in' }}</div>
            </div>
          </div>

          <button type="button" class="logout-btn" (click)="auth.logout()">
            <svg lucideLogOut [size]="16"></svg>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div class="app-main-wrap">
        <header class="topbar">
          <div class="topbar-left">
            <button
              type="button"
              class="menu-btn"
              (click)="sidebarOpen.set(true)"
              aria-label="Open navigation sidebar"
            >
              <svg lucideMenu [size]="20"></svg>
            </button>
            <div class="topbar-greeting">
              <span class="topbar-kicker">MetroLink Unified Transit</span>
            </div>
          </div>

          <div class="topbar-right">
            <a routerLink="/app/planner" class="ml-btn ml-btn-primary ml-btn-sm">
              <svg lucidePlus [size]="15"></svg>
              <span>Plan Journey</span>
            </a>

            <a
              routerLink="/app/notifications"
              class="icon-btn"
              aria-label="View notifications"
            >
              <svg lucideBell [size]="18"></svg>
              @if (sessionStore.unreadNotificationsCount() > 0) {
                <span class="dot"></span>
              }
            </a>

            <a routerLink="/app/profile" class="profile-chip">
              <span class="chip-avatar">{{ initials() }}</span>
              <span class="chip-name">{{ auth.user()?.fullName || 'Passenger' }}</span>
            </a>
          </div>
        </header>

        <main class="app-content ml-page-enter">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [
    `
      .app-shell {
        min-height: 100vh;
        display: flex;
        background: var(--ml-bg);
      }

      .sidebar {
        width: 268px;
        flex-shrink: 0;
        background: linear-gradient(180deg, var(--ml-navy-900) 0%, #0d1d36 100%);
        color: #cbd5e1;
        display: flex;
        flex-direction: column;
        position: sticky;
        top: 0;
        height: 100vh;
        z-index: 950;
        border-right: 1px solid rgba(255, 255, 255, 0.06);
      }

      .sidebar-head {
        padding: 20px 20px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }

      .sidebar-brand {
        display: flex;
        align-items: center;
        gap: 11px;
      }

      .sidebar-logo {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: linear-gradient(135deg, var(--ml-cyan-500), var(--ml-blue-500));
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .sidebar-brand-copy {
        display: flex;
        flex-direction: column;
        line-height: 1.15;
      }

      .sidebar-title {
        font-family: var(--ml-font-display);
        font-size: 17px;
        font-weight: 800;
        color: #ffffff;
      }

      .sidebar-sub {
        font-size: 11px;
        color: var(--ml-cyan-400);
        text-transform: uppercase;
        letter-spacing: 0.08em;
        font-weight: 600;
      }

      .sidebar-close {
        display: none;
        background: transparent;
        border: none;
        color: #94a3b8;
        cursor: pointer;
        padding: 6px;
      }

      .sidebar-nav {
        flex: 1;
        padding: 16px 14px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .nav-group-label {
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #64748b;
        padding: 12px 10px 6px;
      }

      .nav-item {
        display: flex;
        align-items: center;
        gap: 11px;
        padding: 10px 12px;
        border-radius: 10px;
        font-size: 14px;
        font-weight: 500;
        color: #cbd5e1;
        transition: background-color 160ms ease, color 160ms ease;
      }

      .nav-item:hover {
        background: rgba(255, 255, 255, 0.07);
        color: #ffffff;
      }

      .nav-item.is-active {
        background: linear-gradient(90deg, rgba(6, 182, 212, 0.2), rgba(37, 99, 235, 0.16));
        color: #ffffff;
        border: 1px solid rgba(34, 211, 238, 0.28);
      }

      .nav-pill {
        margin-left: auto;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        background: rgba(255, 255, 255, 0.14);
        color: #ffffff;
      }

      .nav-pill-cyan {
        background: rgba(6, 182, 212, 0.24);
        color: var(--ml-cyan-400);
      }

      .sidebar-foot {
        padding: 14px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .user-card {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.05);
      }

      .user-avatar {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: linear-gradient(135deg, var(--ml-blue-500), var(--ml-cyan-500));
        color: #ffffff;
        font-weight: 700;
        font-size: 13px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .user-meta {
        min-width: 0;
      }

      .user-name {
        font-size: 13px;
        font-weight: 600;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .user-email {
        font-size: 11.5px;
        color: #94a3b8;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .logout-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 9px 12px;
        border-radius: 10px;
        border: 1px solid rgba(248, 113, 113, 0.26);
        background: rgba(239, 68, 68, 0.1);
        color: #fca5a5;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 160ms ease;
      }

      .logout-btn:hover {
        background: rgba(239, 68, 68, 0.2);
      }

      .app-main-wrap {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }

      .topbar {
        height: 68px;
        padding: 0 28px;
        background: rgba(255, 255, 255, 0.92);
        backdrop-filter: blur(10px);
        border-bottom: 1px solid var(--ml-border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        position: sticky;
        top: 0;
        z-index: 800;
      }

      .topbar-left {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .menu-btn {
        display: none;
        background: var(--ml-surface);
        border: 1px solid var(--ml-border);
        border-radius: 10px;
        padding: 8px;
        color: var(--ml-navy-900);
        cursor: pointer;
      }

      .topbar-kicker {
        font-size: 13px;
        font-weight: 600;
        color: var(--ml-text-500);
      }

      .topbar-right {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .icon-btn {
        position: relative;
        width: 38px;
        height: 38px;
        border-radius: 10px;
        border: 1px solid var(--ml-border);
        background: #ffffff;
        color: var(--ml-text-700);
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .icon-btn:hover {
        background: var(--ml-surface-muted);
      }

      .dot {
        position: absolute;
        top: 7px;
        right: 8px;
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: var(--ml-cyan-500);
        border: 2px solid #ffffff;
      }

      .profile-chip {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 4px 12px 4px 4px;
        border-radius: 999px;
        border: 1px solid var(--ml-border);
        background: #ffffff;
      }

      .chip-avatar {
        width: 30px;
        height: 30px;
        border-radius: 999px;
        background: var(--ml-navy-900);
        color: #ffffff;
        font-size: 11px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .chip-name {
        font-size: 13px;
        font-weight: 600;
        color: var(--ml-text-900);
      }

      .app-content {
        padding: 28px;
        max-width: 1280px;
        width: 100%;
        margin: 0 auto;
      }

      .sidebar-backdrop {
        display: none;
      }

      @media (max-width: 1024px) {
        .sidebar {
          position: fixed;
          left: 0;
          top: 0;
          transform: translateX(-100%);
          transition: transform 240ms var(--ml-ease);
        }

        .sidebar.is-open {
          transform: translateX(0);
        }

        .sidebar-close {
          display: inline-flex;
        }

        .sidebar-backdrop {
          display: block;
          position: fixed;
          inset: 0;
          background: rgba(6, 15, 30, 0.55);
          z-index: 920;
        }

        .menu-btn {
          display: inline-flex;
        }
      }

      @media (max-width: 640px) {
        .topbar {
          padding: 0 16px;
        }

        .app-content {
          padding: 20px 16px;
        }

        .chip-name,
        .topbar-greeting {
          display: none;
        }
      }
    `,
  ],
})
export class PassengerLayoutComponent {
  readonly auth = inject(AuthService);
  readonly sessionStore = inject(SessionStoreService);
  readonly sidebarOpen = signal(false);

  readonly initials = computed(() => {
    const name = this.auth.user()?.fullName?.trim() || 'MP';
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  });
}
