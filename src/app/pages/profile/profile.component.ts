import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideInfo,
  LucideLogOut,
  LucideMail,
  LucideShieldCheck,
  LucideUser,
  LucideWallet,
} from '@lucide/angular';
import { AuthService } from '../../core/services/auth.service';
import { WalletService } from '../../core/services/wallet.service';
import { parseApiError } from '../../core/services/api-error.util';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    RouterLink,
    DatePipe,
    CurrencyPipe,
    LucideUser,
    LucideMail,
    LucideShieldCheck,
    LucideWallet,
    LucideLogOut,
    LucideInfo,
  ],
  template: `
    <div class="profile-page ml-page-enter">
      <div class="page-head">
        <div>
          <span class="page-kicker">Passenger Account</span>
          <h1>Profile &amp; Session Security</h1>
          <p class="page-sub">Account details decoded directly from your active MetroLink JWT credential.</p>
        </div>

        <button type="button" class="ml-btn ml-btn-danger" (click)="auth.logout()">
          <svg lucideLogOut [size]="16"></svg>
          <span>Sign Out</span>
        </button>
      </div>

      <div class="profile-grid">
        <section class="ml-card profile-card">
          <div class="p-hero">
            <div class="p-avatar">
              <svg lucideUser [size]="28"></svg>
            </div>
            <div>
              <h2>{{ auth.user()?.fullName || 'MetroLink Passenger' }}</h2>
              <p class="p-email">
                <svg lucideMail [size]="14"></svg>
                <span>{{ auth.user()?.email || '—' }}</span>
              </p>
            </div>
          </div>

          <dl class="p-list">
            <div class="p-row">
              <dt>User Identifier</dt>
              <dd class="ml-mono">{{ auth.user()?.userId || '—' }}</dd>
            </div>
            <div class="p-row">
              <dt>Assigned Roles</dt>
              <dd>
                @for (role of auth.user()?.roles ?? []; track role) {
                  <span class="ml-badge ml-badge-info">{{ role }}</span>
                }
              </dd>
            </div>
            <div class="p-row">
              <dt>Token Expiration</dt>
              <dd>{{ auth.user()?.expiresAt ? (auth.user()!.expiresAt | date: 'medium') : '—' }}</dd>
            </div>
            <div class="p-row">
              <dt>Authentication Scheme</dt>
              <dd class="role-chip">
                <svg lucideShieldCheck [size]="15"></svg>
                <span>HMAC-SHA256 JWT Bearer</span>
              </dd>
            </div>
          </dl>
        </section>

        <section class="ml-card side-card">
          <h3>Linked Transit Wallet</h3>
          @if (walletBalance() !== null) {
            <div class="w-bal">{{ walletBalance() | currency: 'INR' : 'symbol' : '1.2-2' }}</div>
          } @else if (walletError()) {
            <p class="w-err">{{ walletError() }}</p>
          } @else {
            <div class="ml-skeleton w-skel"></div>
          }

          <a routerLink="/app/wallet" class="ml-btn ml-btn-secondary">
            <svg lucideWallet [size]="16"></svg>
            <span>Open Transit Wallet</span>
          </a>

          <div class="ml-alert ml-alert-info api-note">
            <svg lucideInfo [size]="18"></svg>
            <div>
              Profile update and admin management endpoints are not exposed in the current backend API; account attributes are read-only from your verified JWT token.
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [
    `
      .profile-page {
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

      .profile-grid {
        display: grid;
        grid-template-columns: 1.15fr 0.85fr;
        gap: 22px;
        align-items: start;
      }

      .profile-card,
      .side-card {
        padding: 26px;
      }

      .p-hero {
        display: flex;
        align-items: center;
        gap: 16px;
        padding-bottom: 20px;
        border-bottom: 1px solid var(--ml-border);
      }

      .p-avatar {
        width: 58px;
        height: 58px;
        border-radius: 16px;
        background: linear-gradient(135deg, var(--ml-navy-900), var(--ml-blue-600));
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .p-hero h2 {
        font-size: 20px;
      }

      .p-email {
        margin-top: 4px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 13.5px;
        color: var(--ml-text-500);
      }

      .p-list {
        margin: 20px 0 0;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .p-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
        font-size: 14px;
      }

      .p-row dt {
        color: var(--ml-text-500);
      }

      .p-row dd {
        margin: 0;
        font-weight: 600;
        color: var(--ml-text-900);
        word-break: break-all;
      }

      .role-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--ml-success-text);
      }

      .side-card {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .w-bal {
        font-family: var(--ml-font-display);
        font-size: 32px;
        font-weight: 800;
        color: var(--ml-navy-900);
      }

      .w-err {
        font-size: 13px;
        color: var(--ml-danger-text);
      }

      .w-skel {
        height: 36px;
        width: 140px;
      }

      @media (max-width: 900px) {
        .profile-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class ProfileComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly walletService = inject(WalletService);

  readonly walletBalance = signal<number | null>(null);
  readonly walletError = signal<string | null>(null);

  ngOnInit(): void {
    this.walletService.getBalance().subscribe({
      next: (res) => this.walletBalance.set(res.balance),
      error: (err) => this.walletError.set(parseApiError(err).message),
    });
  }
}
