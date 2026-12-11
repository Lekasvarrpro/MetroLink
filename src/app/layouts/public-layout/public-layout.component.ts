import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import {
  LucideArrowRight,
  LucideLayoutDashboard,
  LucideLogIn,
  LucideMenu,
  LucideShieldCheck,
  LucideTrainFront,
  LucideUserPlus,
  LucideX,
} from '@lucide/angular';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    LucideTrainFront,
    LucideLogIn,
    LucideUserPlus,
    LucideLayoutDashboard,
    LucideMenu,
    LucideX,
    LucideArrowRight,
    LucideShieldCheck,
  ],
  template: `
    <div class="pub-shell">
      <header class="pub-header">
        <div class="ml-container pub-nav-row">
          <a routerLink="/" class="brand-mark">
            <span class="brand-icon">
              <svg lucideTrainFront [size]="20"></svg>
            </span>
            <span class="brand-text">
              <span class="brand-name">MetroLink</span>
              <span class="brand-tag">Unified Transit</span>
            </span>
          </a>

          <nav class="pub-links" aria-label="Primary navigation">
            <a href="#features" class="pub-link">Features</a>
            <a href="#planner-preview" class="pub-link">Fare Preview</a>
            <a href="#how-it-works" class="pub-link">How It Works</a>
            <a routerLink="/stations" class="pub-link">Stations</a>
            <a routerLink="/fare-calculator" class="pub-link">Fare Calculator</a>
          </nav>

          <div class="pub-actions">
            @if (auth.isAuthenticated()) {
              <a routerLink="/app/dashboard" class="ml-btn ml-btn-primary ml-btn-sm">
                <svg lucideLayoutDashboard [size]="16"></svg>
                <span>Open Dashboard</span>
              </a>
            } @else {
              <a routerLink="/auth/login" class="ml-btn ml-btn-ghost ml-btn-sm">
                <svg lucideLogIn [size]="16"></svg>
                <span>Sign In</span>
              </a>
              <a routerLink="/auth/register" class="ml-btn ml-btn-primary ml-btn-sm">
                <svg lucideUserPlus [size]="16"></svg>
                <span>Get Started</span>
              </a>
            }
          </div>

          <button
            type="button"
            class="mobile-toggle"
            (click)="mobileOpen.set(!mobileOpen())"
            [attr.aria-expanded]="mobileOpen()"
            aria-label="Toggle navigation menu"
          >
            @if (mobileOpen()) {
              <svg lucideX [size]="22"></svg>
            } @else {
              <svg lucideMenu [size]="22"></svg>
            }
          </button>
        </div>

        @if (mobileOpen()) {
          <div class="mobile-drawer">
            <div class="ml-container mobile-drawer-inner">
              <a href="#features" class="mobile-link" (click)="mobileOpen.set(false)">Features</a>
              <a href="#planner-preview" class="mobile-link" (click)="mobileOpen.set(false)">Fare Preview</a>
              <a href="#how-it-works" class="mobile-link" (click)="mobileOpen.set(false)">How It Works</a>
              <a routerLink="/stations" class="mobile-link" (click)="mobileOpen.set(false)">Stations</a>
              <a routerLink="/fare-calculator" class="mobile-link" (click)="mobileOpen.set(false)">Fare Calculator</a>
              <div class="mobile-cta-row">
                @if (auth.isAuthenticated()) {
                  <a routerLink="/app/dashboard" class="ml-btn ml-btn-primary" (click)="mobileOpen.set(false)">
                    <span>Open Dashboard</span>
                    <svg lucideArrowRight [size]="16"></svg>
                  </a>
                } @else {
                  <a routerLink="/auth/login" class="ml-btn ml-btn-secondary" (click)="mobileOpen.set(false)">
                    Sign In
                  </a>
                  <a routerLink="/auth/register" class="ml-btn ml-btn-primary" (click)="mobileOpen.set(false)">
                    Create Account
                  </a>
                }
              </div>
            </div>
          </div>
        }
      </header>

      <main class="pub-main">
        <router-outlet />
      </main>

      <footer class="pub-footer">
        <div class="ml-container footer-grid">
          <div class="footer-brand-col">
            <div class="brand-mark footer-brand">
              <span class="brand-icon">
                <svg lucideTrainFront [size]="20"></svg>
              </span>
              <span class="brand-text">
                <span class="brand-name footer-name">MetroLink</span>
                <span class="brand-tag">Unified Public Transit</span>
              </span>
            </div>
            <p class="footer-copy">
              One unified QR pass, smart transfer discounts, and automatic daily fare capping across metro and urban bus corridors.
            </p>
            <div class="footer-trust">
              <svg lucideShieldCheck [size]="16"></svg>
              <span>JWT-Secured Passenger API</span>
            </div>
          </div>

          <div class="footer-col">
            <h4>Platform</h4>
            <a routerLink="/stations">Station Directory</a>
            <a routerLink="/fare-calculator">Fare Calculator</a>
            <a routerLink="/app/planner">Journey Planner</a>
            <a routerLink="/app/tickets">QR Tickets</a>
          </div>

          <div class="footer-col">
            <h4>Passenger Account</h4>
            <a routerLink="/auth/register">Register Account</a>
            <a routerLink="/auth/login">Passenger Sign In</a>
            <a routerLink="/app/wallet">Transit Wallet</a>
            <a routerLink="/app/dashboard">Dashboard</a>
          </div>

          <div class="footer-col">
            <h4>Transit Network</h4>
            <span class="footer-meta">Metro &amp; Bus Operators</span>
            <span class="footer-meta">Contactless Tap-In / Tap-Out</span>
            <span class="footer-meta">Daily Fare Cap Protection</span>
            <span class="footer-meta">TransferSaver Discounts</span>
          </div>
        </div>

        <div class="ml-container footer-bottom">
          <span>&copy; 2026 MetroLink Transit Systems. All rights reserved.</span>
          <span>Connected to MetroLink ASP.NET Core 10 API</span>
        </div>
      </footer>
    </div>
  `,
  styles: [
    `
      .pub-shell {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
      }

      .pub-header {
        position: sticky;
        top: 0;
        z-index: 900;
        background: rgba(255, 255, 255, 0.92);
        backdrop-filter: blur(12px);
        border-bottom: 1px solid var(--ml-border);
      }

      .pub-nav-row {
        height: 72px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
      }

      .brand-mark {
        display: inline-flex;
        align-items: center;
        gap: 11px;
      }

      .brand-icon {
        width: 40px;
        height: 40px;
        border-radius: 11px;
        background: linear-gradient(135deg, var(--ml-navy-900), var(--ml-blue-600));
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px rgba(11, 23, 42, 0.18);
      }

      .brand-text {
        display: flex;
        flex-direction: column;
        line-height: 1.15;
      }

      .brand-name {
        font-family: var(--ml-font-display);
        font-weight: 800;
        font-size: 18px;
        color: var(--ml-navy-900);
        letter-spacing: -0.02em;
      }

      .brand-tag {
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--ml-cyan-600);
      }

      .pub-links {
        display: flex;
        align-items: center;
        gap: 24px;
      }

      .pub-link {
        font-size: 14px;
        font-weight: 500;
        color: var(--ml-text-700);
        transition: color 160ms ease;
      }

      .pub-link:hover {
        color: var(--ml-blue-600);
      }

      .pub-actions {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .mobile-toggle {
        display: none;
        background: transparent;
        border: 1px solid var(--ml-border);
        border-radius: 10px;
        padding: 8px;
        color: var(--ml-navy-900);
        cursor: pointer;
      }

      .mobile-drawer {
        display: none;
        border-top: 1px solid var(--ml-border);
        background: #ffffff;
      }

      .mobile-drawer-inner {
        padding-top: 14px;
        padding-bottom: 18px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .mobile-link {
        padding: 10px 8px;
        font-size: 15px;
        font-weight: 500;
        color: var(--ml-text-700);
        border-radius: 8px;
      }

      .mobile-link:hover {
        background: var(--ml-bg);
      }

      .mobile-cta-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin-top: 8px;
      }

      .pub-main {
        flex: 1;
      }

      .pub-footer {
        background: var(--ml-navy-900);
        color: #cbd5e1;
        padding: 64px 0 32px;
        margin-top: 64px;
      }

      .footer-grid {
        display: grid;
        grid-template-columns: 1.6fr 1fr 1fr 1fr;
        gap: 40px;
        padding-bottom: 40px;
        border-bottom: 1px solid rgba(148, 163, 184, 0.16);
      }

      .footer-name {
        color: #ffffff;
      }

      .footer-copy {
        margin-top: 16px;
        font-size: 13.5px;
        line-height: 1.65;
        color: #94a3b8;
        max-width: 320px;
      }

      .footer-trust {
        margin-top: 16px;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        background: rgba(6, 182, 212, 0.12);
        color: var(--ml-cyan-400);
        font-size: 12px;
        font-weight: 600;
      }

      .footer-col {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .footer-col h4 {
        color: #ffffff;
        font-size: 14px;
        font-weight: 700;
        margin-bottom: 4px;
      }

      .footer-col a {
        font-size: 13.5px;
        color: #94a3b8;
        transition: color 160ms ease;
      }

      .footer-col a:hover {
        color: var(--ml-cyan-400);
      }

      .footer-meta {
        font-size: 13.5px;
        color: #94a3b8;
      }

      .footer-bottom {
        padding-top: 24px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        font-size: 12.5px;
        color: #64748b;
        flex-wrap: wrap;
      }

      @media (max-width: 960px) {
        .pub-links,
        .pub-actions {
          display: none;
        }

        .mobile-toggle,
        .mobile-drawer {
          display: block;
        }

        .footer-grid {
          grid-template-columns: 1fr 1fr;
        }
      }

      @media (max-width: 600px) {
        .footer-grid {
          grid-template-columns: 1fr;
          gap: 28px;
        }
      }
    `,
  ],
})
export class PublicLayoutComponent {
  readonly auth = inject(AuthService);
  readonly mobileOpen = signal(false);
}
