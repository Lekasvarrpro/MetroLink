import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  LucideArrowRight,
  LucideCircleCheck,
  LucideCircleX,
  LucideEye,
  LucideEyeOff,
  LucideLock,
  LucideMail,
  LucidePhone,
  LucideTrainFront,
  LucideUser,
} from '@lucide/angular';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { parseApiError } from '../../../core/services/api-error.util';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    LucideTrainFront,
    LucideUser,
    LucideMail,
    LucidePhone,
    LucideLock,
    LucideEye,
    LucideEyeOff,
    LucideArrowRight,
    LucideCircleX,
    LucideCircleCheck,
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
              <span class="panel-kicker">New Passenger Onboarding</span>
              <h2>One account for every metro and bus ride.</h2>
              <p>
                Registering automatically provisions your personal MetroLink Transit Wallet and Passenger Pass role.
              </p>

              <ul class="perk-list">
                <li>
                  <svg lucideCircleCheck [size]="16"></svg>
                  <span>Instant digital wallet initialization</span>
                </li>
                <li>
                  <svg lucideCircleCheck [size]="16"></svg>
                  <span>Encrypted QR gate passes</span>
                </li>
                <li>
                  <svg lucideCircleCheck [size]="16"></svg>
                  <span>TransferSaver &amp; daily cap protection</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div class="auth-form-panel">
          <div class="auth-form-box">
            <h1>Create Passenger Account</h1>
            <p class="auth-sub">Fill in your details to start riding with MetroLink.</p>

            @if (serverError()) {
              <div class="ml-alert ml-alert-danger auth-alert" role="alert">
                <svg lucideCircleX [size]="18"></svg>
                <div>{{ serverError() }}</div>
              </div>
            }

            <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form" novalidate>
              <div class="ml-field">
                <label class="ml-label" for="reg-name">Full Name</label>
                <div class="ml-input-wrap">
                  <span class="ml-input-icon"><svg lucideUser [size]="17"></svg></span>
                  <input
                    id="reg-name"
                    type="text"
                    class="ml-input has-icon"
                    [class.is-invalid]="isInvalid('fullName')"
                    formControlName="fullName"
                    placeholder="Aarav Sharma"
                    autocomplete="name"
                  />
                </div>
                @if (isInvalid('fullName')) {
                  <span class="ml-error-text">Full name is required (max 100 characters).</span>
                }
              </div>

              <div class="ml-field">
                <label class="ml-label" for="reg-email">Email Address</label>
                <div class="ml-input-wrap">
                  <span class="ml-input-icon"><svg lucideMail [size]="17"></svg></span>
                  <input
                    id="reg-email"
                    type="email"
                    class="ml-input has-icon"
                    [class.is-invalid]="isInvalid('email')"
                    formControlName="email"
                    placeholder="aarav@example.com"
                    autocomplete="email"
                  />
                </div>
                @if (isInvalid('email')) {
                  <span class="ml-error-text">Please enter a valid email address.</span>
                }
              </div>

              <div class="ml-field">
                <label class="ml-label" for="reg-phone">Phone Number</label>
                <div class="ml-input-wrap">
                  <span class="ml-input-icon"><svg lucidePhone [size]="17"></svg></span>
                  <input
                    id="reg-phone"
                    type="tel"
                    class="ml-input has-icon"
                    [class.is-invalid]="isInvalid('phoneNumber')"
                    formControlName="phoneNumber"
                    placeholder="+91 9876543210"
                    autocomplete="tel"
                  />
                </div>
                @if (isInvalid('phoneNumber')) {
                  <span class="ml-error-text">Please enter a valid phone number.</span>
                }
              </div>

              <div class="ml-field">
                <label class="ml-label" for="reg-password">Password</label>
                <div class="ml-input-wrap">
                  <span class="ml-input-icon"><svg lucideLock [size]="17"></svg></span>
                  <input
                    id="reg-password"
                    [type]="showPassword() ? 'text' : 'password'"
                    class="ml-input has-icon has-trailing"
                    [class.is-invalid]="isInvalid('password')"
                    formControlName="password"
                    placeholder="Min 6 chars, 1 lowercase & 1 digit"
                    autocomplete="new-password"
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
                  <span class="ml-error-text">
                    Password must be at least 6 characters and include a lowercase letter and a digit.
                  </span>
                } @else {
                  <span class="ml-hint-text">At least 6 characters, including 1 lowercase letter and 1 number.</span>
                }
              </div>

              <button type="submit" class="ml-btn ml-btn-primary ml-btn-lg auth-submit" [disabled]="submitting()">
                <span>{{ submitting() ? 'Creating Account...' : 'Create Account' }}</span>
                <svg lucideArrowRight [size]="17"></svg>
              </button>
            </form>

            <div class="auth-footer">
              <span>Already have an account?</span>
              <a routerLink="/auth/login" class="auth-link">Sign in instead</a>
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
        max-width: 1020px;
        background: #ffffff;
        border: 1px solid var(--ml-border);
        border-radius: var(--ml-radius-xl);
        overflow: hidden;
        box-shadow: var(--ml-shadow-lg);
        display: grid;
        grid-template-columns: 0.92fr 1.08fr;
      }

      .auth-brand-panel {
        position: relative;
        background: url('/assets/images/station-concourse.jpg') center/cover no-repeat;
        color: #ffffff;
        min-height: 560px;
        display: flex;
      }

      .auth-panel-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(160deg, rgba(6, 15, 30, 0.9) 0%, rgba(17, 34, 64, 0.85) 100%);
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
        font-size: 27px;
        line-height: 1.2;
      }

      .auth-panel-copy p {
        margin-top: 12px;
        color: #cbd5e1;
        font-size: 14px;
      }

      .perk-list {
        margin: 22px 0 0;
        padding: 0;
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .perk-list li {
        display: flex;
        align-items: center;
        gap: 9px;
        font-size: 13.5px;
        color: #e2e8f0;
      }

      .perk-list svg {
        color: var(--ml-cyan-400);
        flex-shrink: 0;
      }

      .auth-form-panel {
        padding: 38px 40px;
        display: flex;
        align-items: center;
      }

      .auth-form-box {
        width: 100%;
      }

      .auth-form-box h1 {
        font-size: 25px;
        font-weight: 800;
      }

      .auth-sub {
        margin-top: 6px;
        color: var(--ml-text-500);
        font-size: 14px;
      }

      .auth-alert {
        margin-top: 16px;
      }

      .auth-form {
        margin-top: 22px;
        display: flex;
        flex-direction: column;
        gap: 16px;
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

      .auth-submit {
        margin-top: 4px;
        width: 100%;
      }

      .auth-footer {
        margin-top: 20px;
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
          padding: 30px 24px;
        }
      }
    `,
  ],
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly submitting = signal(false);
  readonly showPassword = signal(false);
  readonly serverError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: ['', [Validators.required, Validators.pattern(/^[+]?[\d\s\-()]{7,20}$/)]],
    password: [
      '',
      [Validators.required, Validators.minLength(6), Validators.pattern(/^(?=.*[a-z])(?=.*\d).{6,}$/)],
    ],
  });

  isInvalid(controlName: 'fullName' | 'email' | 'phoneNumber' | 'password'): boolean {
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

    this.authService.register(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.toast.success('Account Created', res.message || 'Registration successful.');
        void this.router.navigateByUrl('/app/dashboard');
      },
      error: (err) => {
        this.submitting.set(false);
        const parsed = parseApiError(err, 'Unable to register account.');
        this.serverError.set(parsed.message);
      },
    });
  }
}
