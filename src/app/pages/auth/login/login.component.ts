import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  LucideArrowRight,
  LucideCircleX,
  LucideEye,
  LucideEyeOff,
  LucideLock,
  LucideMail,
  LucideShieldCheck,
  LucideTrainFront,
} from '@lucide/angular';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { parseApiError } from '../../../core/services/api-error.util';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    LucideTrainFront,
    LucideMail,
    LucideLock,
    LucideEye,
    LucideEyeOff,
    LucideArrowRight,
    LucideCircleX,
    LucideShieldCheck,
  ],
  template: `
    <div class="auth-page ml-page-enter">
      <div class="auth-shell">
        <div class="auth-brand-panel">
          <div class="auth-panel-overlay"></div>
          <div class="auth-panel-inner">
            <a routerLink="/" class="auth-logo">
              <span class="logo-box"><svg lucideTrainFront [size]="20"></svg></span>
              <span>MetroLink</span>
            </a>

            <div class="auth-panel-copy">
              <span class="panel-kicker">Passenger Access</span>
              <h2>Welcome back to unified city transit.</h2>
              <p>
                Sign in to plan journeys, generate contactless QR passes, manage your wallet balance, and track daily fare caps.
              </p>
              <div class="panel-badge">
                <svg lucideShieldCheck [size]="16"></svg>
                <span>Protected by JWT Bearer Authentication</span>
              </div>
            </div>
          </div>
        </div>

        <div class="auth-form-panel">
          <div class="auth-form-box">
            <h1>Sign in to MetroLink</h1>
            <p class="auth-sub">Enter your registered passenger email and password.</p>

            @if (serverError()) {
              <div class="ml-alert ml-alert-danger auth-alert" role="alert">
                <svg lucideCircleX [size]="18"></svg>
                <div>{{ serverError() }}</div>
              </div>
            }

            <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form" novalidate>
              <div class="ml-field">
                <label class="ml-label" for="login-email">Email Address</label>
                <div class="ml-input-wrap">
                  <span class="ml-input-icon"><svg lucideMail [size]="17"></svg></span>
                  <input
                    id="login-email"
                    type="email"
                    class="ml-input has-icon"
                    [class.is-invalid]="isInvalid('email')"
                    formControlName="email"
                    placeholder="passenger@example.com"
                    autocomplete="email"
                  />
                </div>
                @if (isInvalid('email')) {
                  <span class="ml-error-text">Please enter a valid email address.</span>
                }
              </div>

              <div class="ml-field">
                <label class="ml-label" for="login-password">Password</label>
                <div class="ml-input-wrap">
                  <span class="ml-input-icon"><svg lucideLock [size]="17"></svg></span>
                  <input
                    id="login-password"
                    [type]="showPassword() ? 'text' : 'password'"
                    class="ml-input has-icon has-trailing"
                    [class.is-invalid]="isInvalid('password')"
                    formControlName="password"
                    placeholder="Enter your password"
                    autocomplete="current-password"
                  />
                  <button
                    type="button"
                    class="pwd-toggle"
                    (click)="showPassword.set(!showPassword())"
                    [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
                  >
                    @if (showPassword()) {
                      <svg lucideEyeOff [size]="17"></svg>
                    } @else {
                      <svg lucideEye [size]="17"></svg>
                    }
                  </button>
                </div>
                @if (isInvalid('password')) {
                  <span class="ml-error-text">Password is required.</span>
                }
              </div>

              <button type="submit" class="ml-btn ml-btn-primary ml-btn-lg auth-submit" [disabled]="submitting()">
                <span>{{ submitting() ? 'Signing In...' : 'Sign In' }}</span>
                <svg lucideArrowRight [size]="17"></svg>
              </button>
            </form>

            <div class="auth-footer">
              <span>New to MetroLink?</span>
              <a routerLink="/auth/register" class="auth-link">Create a passenger account</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .auth-page {
        min-height: calc(100vh - 73px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 36px 20px;
        background: var(--ml-bg);
      }

      .auth-shell {
        width: 100%;
        max-width: 980px;
        background: #ffffff;
        border: 1px solid var(--ml-border);
        border-radius: var(--ml-radius-xl);
        overflow: hidden;
        box-shadow: var(--ml-shadow-lg);
        display: grid;
        grid-template-columns: 0.95fr 1.05fr;
      }

      .auth-brand-panel {
        position: relative;
        background: url('/assets/images/hero-metro.jpg') center/cover no-repeat;
        color: #ffffff;
        min-height: 520px;
        display: flex;
      }

      .auth-panel-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(160deg, rgba(6, 15, 30, 0.88) 0%, rgba(17, 34, 64, 0.84) 100%);
      }

      .auth-panel-inner {
        position: relative;
        z-index: 1;
        padding: 36px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }

      .auth-logo {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        font-family: var(--ml-font-display);
        font-weight: 800;
        font-size: 19px;
        color: #ffffff;
      }

      .logo-box {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: linear-gradient(135deg, var(--ml-cyan-500), var(--ml-blue-500));
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .panel-kicker {
        display: inline-block;
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--ml-cyan-400);
        margin-bottom: 10px;
      }

      .auth-panel-copy h2 {
        color: #ffffff;
        font-size: 28px;
        line-height: 1.2;
      }

      .auth-panel-copy p {
        margin-top: 12px;
        color: #cbd5e1;
        font-size: 14px;
      }

      .panel-badge {
        margin-top: 22px;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 14px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.1);
        font-size: 12.5px;
        font-weight: 600;
        color: #e2e8f0;
      }

      .auth-form-panel {
        padding: 44px 40px;
        display: flex;
        align-items: center;
      }

      .auth-form-box {
        width: 100%;
      }

      .auth-form-box h1 {
        font-size: 26px;
        font-weight: 800;
      }

      .auth-sub {
        margin-top: 6px;
        color: var(--ml-text-500);
        font-size: 14px;
      }

      .auth-alert {
        margin-top: 18px;
      }

      .auth-form {
        margin-top: 24px;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }

      .pwd-toggle {
        position: absolute;
        right: 10px;
        background: transparent;
        border: none;
        padding: 6px;
        color: var(--ml-text-400);
        cursor: pointer;
        display: inline-flex;
      }

      .pwd-toggle:hover {
        color: var(--ml-text-700);
      }

      .auth-submit {
        margin-top: 6px;
        width: 100%;
      }

      .auth-footer {
        margin-top: 22px;
        text-align: center;
        font-size: 13.5px;
        color: var(--ml-text-500);
        display: flex;
        justify-content: center;
        gap: 6px;
      }

      .auth-link {
        color: var(--ml-blue-600);
        font-weight: 600;
      }

      @media (max-width: 840px) {
        .auth-shell {
          grid-template-columns: 1fr;
        }

        .auth-brand-panel {
          min-height: 220px;
        }

        .auth-form-panel {
          padding: 32px 24px;
        }
      }
    `,
  ],
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);

  readonly submitting = signal(false);
  readonly showPassword = signal(false);
  readonly serverError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  isInvalid(controlName: 'email' | 'password'): boolean {
    const c = this.form.controls[controlName];
    return c.invalid && (c.dirty || c.touched);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.serverError.set(null);

    this.authService.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.toast.success('Welcome back', res.message || 'Login successful.');
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/app/dashboard';
        void this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.submitting.set(false);
        const parsed = parseApiError(err, 'Invalid email or password.');
        this.serverError.set(parsed.message);
      },
    });
  }
}
