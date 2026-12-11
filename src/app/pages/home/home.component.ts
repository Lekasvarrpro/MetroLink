import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  LucideArrowRight,
  LucideCalculator,
  LucideCircleCheck,
  LucideClock,
  LucideCompass,
  LucideInfo,
  LucideLayers,
  LucideMapPin,
  LucideQrCode,
  LucideRoute,
  LucideShieldCheck,
  LucideSparkles,
  LucideTrainFront,
  LucideWallet,
  LucideZap,
} from '@lucide/angular';
import { AuthService } from '../../core/services/auth.service';
import { FareService } from '../../core/services/fare.service';
import { StationsService } from '../../core/services/stations.service';
import { parseApiError } from '../../core/services/api-error.util';
import { FareResponse, Station } from '../../shared/models/api.models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    CurrencyPipe,
    LucideTrainFront,
    LucideQrCode,
    LucideWallet,
    LucideShieldCheck,
    LucideArrowRight,
    LucideCircleCheck,
    LucideRoute,
    LucideCalculator,
    LucideLayers,
    LucideZap,
    LucideMapPin,
    LucideClock,
    LucideCompass,
    LucideSparkles,
    LucideInfo,
  ],
  template: `
    <!-- HERO SECTION -->
    <section class="hero">
      <div class="ml-container hero-grid">
        <div class="hero-copy">
          <div class="hero-eyebrow">
            <svg lucideSparkles [size]="15"></svg>
            <span>Unified Public Transit &amp; Smart Fare Engine</span>
          </div>

          <h1 class="hero-title">One Journey. Every Transit.</h1>

          <p class="hero-lead">
            MetroLink connects urban metro lines and city bus corridors under a single digital QR pass,
            automated TransferSaver discounts, and daily fare-cap protection.
          </p>

          <div class="hero-cta">
            @if (auth.isAuthenticated()) {
              <a routerLink="/app/planner" class="ml-btn ml-btn-accent ml-btn-lg">
                <span>Plan a Journey</span>
                <svg lucideArrowRight [size]="18"></svg>
              </a>
              <a routerLink="/app/dashboard" class="ml-btn ml-btn-secondary ml-btn-lg hero-sec-btn">
                <span>Passenger Dashboard</span>
              </a>
            } @else {
              <a routerLink="/auth/register" class="ml-btn ml-btn-accent ml-btn-lg">
                <span>Create Passenger Account</span>
                <svg lucideArrowRight [size]="18"></svg>
              </a>
              <a routerLink="/auth/login" class="ml-btn ml-btn-secondary ml-btn-lg hero-sec-btn">
                <span>Sign In</span>
              </a>
            }
          </div>

          <div class="hero-metrics">
            <div class="metric-item">
              <div class="metric-icon">
                <svg lucideQrCode [size]="18"></svg>
              </div>
              <div>
                <div class="metric-val">Instant QR Pass</div>
                <div class="metric-lbl">Tap-In &amp; Tap-Out ready</div>
              </div>
            </div>
            <div class="metric-item">
              <div class="metric-icon">
                <svg lucideLayers [size]="18"></svg>
              </div>
              <div>
                <div class="metric-val">TransferSaver</div>
                <div class="metric-lbl">Automatic corridor discounts</div>
              </div>
            </div>
            <div class="metric-item">
              <div class="metric-icon">
                <svg lucideShieldCheck [size]="18"></svg>
              </div>
              <div>
                <div class="metric-val">Daily Fare Cap</div>
                <div class="metric-lbl">Protected daily spending</div>
              </div>
            </div>
          </div>
        </div>

        <div class="hero-visual">
          <div class="hero-image-card">
            <img
              src="/assets/images/hero-metro.jpg"
              alt="Modern urban metro train arriving at an elevated glass-and-steel transit station"
              class="hero-img"
            />
            <div class="hero-img-overlay"></div>
            <div class="hero-floating-card">
              <div class="floating-top">
                <span class="floating-badge">
                  <svg lucideTrainFront [size]="14"></svg>
                  <span>Unified Transit Pass</span>
                </span>
                <span class="floating-status">Active Gate Ready</span>
              </div>
              <div class="floating-route">
                <span>Metro Corridor</span>
                <svg lucideArrowRight [size]="15"></svg>
                <span>City Bus Transfer</span>
              </div>
              <div class="floating-foot">
                <span>Contactless QR Validation</span>
                <span class="floating-cap">Daily Cap Protected</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- JOURNEY PLANNER & FARE PREVIEW -->
    <section id="planner-preview" class="section">
      <div class="ml-container">
        <div class="section-head">
          <span class="section-kicker">Interactive Fare Preview</span>
          <h2 class="section-title">Estimate your multimodal fare before you ride</h2>
          <p class="section-desc">
            Select a transit operator, distance, and transfer status to preview MetroLink's real-time fare engine.
          </p>
        </div>

        <div class="ml-card preview-card">
          <form [formGroup]="previewForm" (ngSubmit)="calculatePreview()" class="preview-form">
            <div class="preview-fields">
              <div class="ml-field">
                <label class="ml-label" for="preview-op">Transit Operator</label>
                <select id="preview-op" class="ml-select" formControlName="operatorId">
                  <option [ngValue]="1">Operator #1 · Metro Rail</option>
                  <option [ngValue]="2">Operator #2 · City Bus</option>
                </select>
              </div>

              <div class="ml-field">
                <label class="ml-label" for="preview-dist">Distance (km)</label>
                <input
                  id="preview-dist"
                  type="number"
                  step="0.5"
                  min="0.1"
                  max="500"
                  class="ml-input"
                  formControlName="distanceKm"
                />
              </div>

              <div class="ml-field">
                <label class="ml-label" for="preview-prev">Prior Daily Spending (₹)</label>
                <input
                  id="preview-prev"
                  type="number"
                  step="1"
                  min="0"
                  class="ml-input"
                  formControlName="previousJourneySpending"
                />
              </div>

              <div class="ml-field preview-toggle-wrap">
                <label class="ml-label">Transfer Journey</label>
                <label class="checkbox-pill">
                  <input type="checkbox" formControlName="isTransfer" />
                  <span>Apply TransferSaver</span>
                </label>
              </div>
            </div>

            <div class="preview-actions">
              <button type="submit" class="ml-btn ml-btn-primary" [disabled]="calculating() || previewForm.invalid">
                <svg lucideCalculator [size]="16"></svg>
                <span>{{ calculating() ? 'Calculating...' : 'Calculate Live Fare' }}</span>
              </button>
              <a routerLink="/fare-calculator" class="ml-btn ml-btn-secondary">
                <span>Full Fare Calculator</span>
                <svg lucideArrowRight [size]="15"></svg>
              </a>
            </div>
          </form>

          @if (previewFare(); as fare) {
            <div class="preview-result">
              <div class="preview-result-head">
                <div class="preview-source">
                  @if (isLiveResult()) {
                    <span class="ml-badge ml-badge-success">Live API Calculation</span>
                  } @else {
                    <span class="ml-badge ml-badge-warning">Demonstration Preview (API Offline)</span>
                  }
                  <span class="preview-msg">{{ fare.message }}</span>
                </div>
                <div class="preview-final">
                  <span class="final-lbl">Estimated Final Fare</span>
                  <span class="final-val">{{ fare.finalFare | currency: 'INR' : 'symbol' : '1.2-2' }}</span>
                </div>
              </div>

              <div class="breakdown-strip">
                <div class="bd-item">
                  <span>Base Fare</span>
                  <strong>{{ fare.baseFare | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
                </div>
                <div class="bd-item">
                  <span>Distance Charge</span>
                  <strong>{{ fare.distanceFare | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
                </div>
                <div class="bd-item">
                  <span>Transfer Discount</span>
                  <strong class="discount">-{{ fare.transferDiscount | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
                </div>
                <div class="bd-item">
                  <span>Daily Spending / Cap</span>
                  <strong>
                    {{ fare.dailySpending | currency: 'INR' : 'symbol' : '1.2-2' }} /
                    {{ fare.dailyCap | currency: 'INR' : 'symbol' : '1.2-2' }}
                  </strong>
                </div>
              </div>
            </div>
          } @else if (previewError()) {
            <div class="ml-alert ml-alert-warning preview-alert">
              <svg lucideInfo [size]="18"></svg>
              <div>
                <strong>Live API Unavailable:</strong> {{ previewError() }}
                <button type="button" class="inline-demo-btn" (click)="runSamplePreview()">
                  View Sample Rule Calculation (Demo)
                </button>
              </div>
            </div>
          }

          @if (stationsCount() > 0) {
            <div class="stations-live-strip">
              <svg lucideMapPin [size]="15"></svg>
              <span>{{ stationsCount() }} transit stations loaded live from MetroLink API</span>
              <a routerLink="/stations" class="strip-link">Explore Stations</a>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- PLATFORM FEATURES & BENEFITS -->
    <section id="features" class="section section-tinted">
      <div class="ml-container">
        <div class="section-head">
          <span class="section-kicker">Platform Capabilities</span>
          <h2 class="section-title">Engineered for modern urban mobility</h2>
          <p class="section-desc">
            Every passenger touchpoint—from fare calculation to QR gate validation—is unified in one fast interface.
          </p>
        </div>

        <div class="feature-grid">
          <article class="ml-card ml-card-interactive feature-card">
            <div class="feature-icon icon-navy">
              <svg lucideRoute [size]="22"></svg>
            </div>
            <h3>Multimodal Journey Planning</h3>
            <p>
              Select origin and destination stations within an operator network, review exact distance fares, and confirm journeys in seconds.
            </p>
          </article>

          <article class="ml-card ml-card-interactive feature-card">
            <div class="feature-icon icon-cyan">
              <svg lucideQrCode [size]="22"></svg>
            </div>
            <h3>Cryptographic QR Tickets</h3>
            <p>
              Each confirmed journey issues a unique server-generated QR token with a 3-hour validity window for seamless entry and exit gates.
            </p>
          </article>

          <article class="ml-card ml-card-interactive feature-card">
            <div class="feature-icon icon-blue">
              <svg lucideWallet [size]="22"></svg>
            </div>
            <h3>Integrated Transit Wallet</h3>
            <p>
              Check your live balance, top up instantly for rides, and settle fares automatically upon gate tap-out without ticket queues.
            </p>
          </article>

          <article class="ml-card ml-card-interactive feature-card">
            <div class="feature-icon icon-emerald">
              <svg lucideZap [size]="22"></svg>
            </div>
            <h3>TransferSaver &amp; Daily Cap</h3>
            <p>
              Save automatically on qualifying transfer legs and never pay above your operator's daily fare cap ceiling.
            </p>
          </article>
        </div>

        <!-- Visual Showcase Split -->
        <div class="showcase-grid">
          <div class="ml-card showcase-card">
            <div class="showcase-media">
              <img
                src="/assets/images/station-concourse.jpg"
                alt="Bright modern metro station interior concourse"
              />
            </div>
            <div class="showcase-body">
              <span class="ml-badge ml-badge-info">Station Network</span>
              <h3>Connected Metro &amp; Bus Hubs</h3>
              <p>
                Search stations by name or code, filter by transport operator, and inspect live station metadata before planning your trip.
              </p>
              <a routerLink="/stations" class="showcase-link">
                <span>Browse Station Directory</span>
                <svg lucideArrowRight [size]="15"></svg>
              </a>
            </div>
          </div>

          <div class="ml-card showcase-card">
            <div class="showcase-media">
              <img
                src="/assets/images/smart-gate.jpg"
                alt="Passenger scanning digital QR pass at modern transit fare gate"
              />
            </div>
            <div class="showcase-body">
              <span class="ml-badge ml-badge-success">Contactless Gates</span>
              <h3>Seamless Tap-In &amp; Tap-Out</h3>
              <p>
                Validate your active QR ticket at entry and exit gates. Fare deduction and journey completion happen atomically on exit.
              </p>
              <a [routerLink]="auth.isAuthenticated() ? '/app/tickets' : '/auth/register'" class="showcase-link">
                <span>{{ auth.isAuthenticated() ? 'Open QR Tickets' : 'Start Riding with MetroLink' }}</span>
                <svg lucideArrowRight [size]="15"></svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- HOW IT WORKS -->
    <section id="how-it-works" class="section">
      <div class="ml-container">
        <div class="section-head">
          <span class="section-kicker">How It Works</span>
          <h2 class="section-title">From station selection to gate exit in four steps</h2>
        </div>

        <div class="steps-grid">
          <div class="ml-card step-card">
            <div class="step-num">01</div>
            <div class="step-icon"><svg lucideCompass [size]="20"></svg></div>
            <h3>Choose Corridor</h3>
            <p>Pick your transit operator, origin, and destination station with transparent fare estimates.</p>
          </div>

          <div class="ml-card step-card">
            <div class="step-num">02</div>
            <div class="step-icon"><svg lucideQrCode [size]="20"></svg></div>
            <h3>Receive QR Ticket</h3>
            <p>Confirm the journey to receive a unique server-signed QR pass valid for entry.</p>
          </div>

          <div class="ml-card step-card">
            <div class="step-num">03</div>
            <div class="step-icon"><svg lucideClock [size]="20"></svg></div>
            <h3>Tap-In at Gate</h3>
            <p>Scan your QR pass at the origin gate to transition your journey to InProgress.</p>
          </div>

          <div class="ml-card step-card">
            <div class="step-num">04</div>
            <div class="step-icon"><svg lucideCircleCheck [size]="20"></svg></div>
            <h3>Tap-Out &amp; Settle</h3>
            <p>Tap out at your destination to complete the ride and deduct the capped fare from your wallet.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- FINAL CTA -->
    <section class="section">
      <div class="ml-container">
        <div class="cta-banner">
          <div class="cta-copy">
            <h2>Ready for unified city transit?</h2>
            <p>
              Create your MetroLink passenger account in under a minute and experience frictionless QR ticketing.
            </p>
          </div>
          <div class="cta-actions">
            @if (auth.isAuthenticated()) {
              <a routerLink="/app/dashboard" class="ml-btn ml-btn-accent ml-btn-lg">
                <span>Go to Dashboard</span>
                <svg lucideArrowRight [size]="18"></svg>
              </a>
            } @else {
              <a routerLink="/auth/register" class="ml-btn ml-btn-accent ml-btn-lg">
                <span>Register Free</span>
                <svg lucideArrowRight [size]="18"></svg>
              </a>
              <a routerLink="/auth/login" class="ml-btn ml-btn-secondary ml-btn-lg">
                <span>Sign In</span>
              </a>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .hero {
        background: radial-gradient(circle at top right, #173463 0%, var(--ml-navy-900) 58%, var(--ml-navy-950) 100%);
        color: #ffffff;
        padding: 72px 0 84px;
        position: relative;
        overflow: hidden;
      }

      .hero-grid {
        display: grid;
        grid-template-columns: 1.08fr 0.92fr;
        gap: 48px;
        align-items: center;
      }

      .hero-eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 14px;
        border-radius: 999px;
        background: rgba(6, 182, 212, 0.14);
        border: 1px solid rgba(34, 211, 238, 0.3);
        color: var(--ml-cyan-400);
        font-size: 12.5px;
        font-weight: 600;
        margin-bottom: 20px;
      }

      .hero-title {
        font-size: clamp(2.35rem, 4.4vw, 3.65rem);
        font-weight: 800;
        line-height: 1.08;
        color: #ffffff;
        margin-bottom: 18px;
      }

      .hero-lead {
        font-size: 16.5px;
        line-height: 1.65;
        color: #cbd5e1;
        max-width: 560px;
      }

      .hero-cta {
        display: flex;
        flex-wrap: wrap;
        gap: 14px;
        margin-top: 28px;
      }

      .hero-sec-btn {
        background: rgba(255, 255, 255, 0.08);
        color: #ffffff;
        border-color: rgba(255, 255, 255, 0.22);
      }

      .hero-sec-btn:hover {
        background: rgba(255, 255, 255, 0.16);
        border-color: rgba(255, 255, 255, 0.35);
      }

      .hero-metrics {
        margin-top: 40px;
        padding-top: 28px;
        border-top: 1px solid rgba(255, 255, 255, 0.12);
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 18px;
      }

      .metric-item {
        display: flex;
        align-items: center;
        gap: 11px;
      }

      .metric-icon {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.08);
        color: var(--ml-cyan-400);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .metric-val {
        font-size: 13.5px;
        font-weight: 700;
        color: #ffffff;
      }

      .metric-lbl {
        font-size: 12px;
        color: #94a3b8;
      }

      .hero-image-card {
        position: relative;
        border-radius: 22px;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow: 0 28px 60px rgba(3, 8, 20, 0.55);
        aspect-ratio: 16 / 11;
      }

      .hero-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .hero-img-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(11, 23, 42, 0.1) 20%, rgba(6, 15, 30, 0.85) 100%);
      }

      .hero-floating-card {
        position: absolute;
        left: 18px;
        right: 18px;
        bottom: 18px;
        padding: 16px 18px;
        border-radius: 14px;
        background: rgba(11, 23, 42, 0.86);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(34, 211, 238, 0.28);
        color: #ffffff;
      }

      .floating-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        font-size: 12px;
      }

      .floating-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--ml-cyan-400);
        font-weight: 600;
      }

      .floating-status {
        padding: 2px 9px;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.18);
        color: #6ee7b7;
        font-weight: 600;
      }

      .floating-route {
        margin-top: 8px;
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: var(--ml-font-display);
        font-size: 16px;
        font-weight: 700;
      }

      .floating-foot {
        margin-top: 8px;
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        color: #94a3b8;
      }

      .floating-cap {
        color: #e2e8f0;
        font-weight: 600;
      }

      /* Sections */
      .section {
        padding: 72px 0;
      }

      .section-tinted {
        background: var(--ml-bg-subtle);
      }

      .section-head {
        max-width: 660px;
        margin-bottom: 36px;
      }

      .section-kicker {
        display: inline-block;
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.09em;
        color: var(--ml-cyan-600);
        margin-bottom: 8px;
      }

      .section-title {
        font-size: clamp(1.65rem, 2.8vw, 2.2rem);
        font-weight: 800;
        line-height: 1.2;
      }

      .section-desc {
        margin-top: 10px;
        color: var(--ml-text-500);
        font-size: 15.5px;
      }

      /* Preview Card */
      .preview-card {
        padding: 28px;
      }

      .preview-fields {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;
      }

      .checkbox-pill {
        min-height: 44px;
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 0 14px;
        border: 1px solid var(--ml-border-strong);
        border-radius: var(--ml-radius-md);
        background: var(--ml-surface-muted);
        font-size: 13.5px;
        font-weight: 500;
        cursor: pointer;
      }

      .preview-actions {
        margin-top: 20px;
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }

      .preview-result {
        margin-top: 24px;
        padding: 20px;
        border-radius: var(--ml-radius-md);
        background: var(--ml-surface-muted);
        border: 1px solid var(--ml-border);
      }

      .preview-result-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        flex-wrap: wrap;
        padding-bottom: 16px;
        border-bottom: 1px solid var(--ml-border);
      }

      .preview-source {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }

      .preview-msg {
        font-size: 13.5px;
        color: var(--ml-text-700);
      }

      .preview-final {
        text-align: right;
      }

      .final-lbl {
        display: block;
        font-size: 12px;
        color: var(--ml-text-500);
      }

      .final-val {
        font-family: var(--ml-font-display);
        font-size: 26px;
        font-weight: 800;
        color: var(--ml-navy-900);
      }

      .breakdown-strip {
        margin-top: 16px;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 14px;
      }

      .bd-item {
        background: #ffffff;
        padding: 12px 14px;
        border-radius: 10px;
        border: 1px solid var(--ml-border);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .bd-item span {
        font-size: 12px;
        color: var(--ml-text-500);
      }

      .bd-item strong {
        font-size: 15px;
        color: var(--ml-text-900);
      }

      .bd-item strong.discount {
        color: var(--ml-success-text);
      }

      .preview-alert {
        margin-top: 20px;
      }

      .inline-demo-btn {
        margin-left: 8px;
        background: transparent;
        border: none;
        padding: 0;
        color: var(--ml-blue-600);
        font-weight: 700;
        text-decoration: underline;
        cursor: pointer;
      }

      .stations-live-strip {
        margin-top: 18px;
        padding-top: 16px;
        border-top: 1px solid var(--ml-border);
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        color: var(--ml-text-700);
      }

      .strip-link {
        margin-left: auto;
        color: var(--ml-blue-600);
        font-weight: 600;
      }

      /* Features */
      .feature-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 20px;
      }

      .feature-card {
        padding: 24px;
      }

      .feature-icon {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 16px;
      }

      .icon-navy {
        background: #e2e8f0;
        color: var(--ml-navy-900);
      }
      .icon-cyan {
        background: var(--ml-cyan-50);
        color: var(--ml-cyan-600);
      }
      .icon-blue {
        background: var(--ml-blue-50);
        color: var(--ml-blue-600);
      }
      .icon-emerald {
        background: var(--ml-success-bg);
        color: var(--ml-success-text);
      }

      .feature-card h3 {
        font-size: 16.5px;
        margin-bottom: 8px;
      }

      .feature-card p {
        font-size: 13.5px;
        color: var(--ml-text-500);
      }

      .showcase-grid {
        margin-top: 28px;
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 24px;
      }

      .showcase-card {
        overflow: hidden;
        display: grid;
        grid-template-columns: 0.92fr 1.08fr;
      }

      .showcase-media {
        min-height: 220px;
        max-height: 260px;
        overflow: hidden;
      }

      .showcase-media img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .showcase-body {
        padding: 24px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 10px;
      }

      .showcase-body h3 {
        font-size: 18px;
      }

      .showcase-body p {
        font-size: 13.5px;
        color: var(--ml-text-500);
      }

      .showcase-link {
        margin-top: 4px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 13.5px;
        font-weight: 700;
        color: var(--ml-blue-600);
      }

      /* Steps */
      .steps-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 20px;
      }

      .step-card {
        padding: 24px;
        position: relative;
      }

      .step-num {
        font-family: var(--ml-font-mono);
        font-size: 12px;
        font-weight: 700;
        color: var(--ml-cyan-600);
        margin-bottom: 12px;
      }

      .step-icon {
        width: 40px;
        height: 40px;
        border-radius: 10px;
        background: var(--ml-bg);
        color: var(--ml-navy-900);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 14px;
      }

      .step-card h3 {
        font-size: 16px;
        margin-bottom: 6px;
      }

      .step-card p {
        font-size: 13.5px;
        color: var(--ml-text-500);
      }

      /* CTA Banner */
      .cta-banner {
        padding: 40px 44px;
        border-radius: var(--ml-radius-xl);
        background: linear-gradient(135deg, var(--ml-navy-900) 0%, #173463 100%);
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
        flex-wrap: wrap;
        box-shadow: var(--ml-shadow-lg);
      }

      .cta-copy h2 {
        color: #ffffff;
        font-size: 28px;
      }

      .cta-copy p {
        margin-top: 8px;
        color: #cbd5e1;
        max-width: 520px;
      }

      .cta-actions {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
      }

      @media (max-width: 1080px) {
        .hero-grid,
        .showcase-grid {
          grid-template-columns: 1fr;
        }

        .feature-grid,
        .steps-grid {
          grid-template-columns: repeat(2, 1fr);
        }

        .preview-fields,
        .breakdown-strip {
          grid-template-columns: repeat(2, 1fr);
        }
      }

      @media (max-width: 640px) {
        .hero {
          padding: 48px 0 56px;
        }

        .hero-metrics,
        .feature-grid,
        .steps-grid,
        .preview-fields,
        .breakdown-strip,
        .showcase-card {
          grid-template-columns: 1fr;
        }

        .cta-banner {
          padding: 28px 22px;
        }
      }
    `,
  ],
})
export class HomeComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly stationsService = inject(StationsService);
  private readonly fareService = inject(FareService);
  readonly auth = inject(AuthService);

  readonly calculating = signal(false);
  readonly previewFare = signal<FareResponse | null>(null);
  readonly previewError = signal<string | null>(null);
  readonly isLiveResult = signal(true);
  readonly stationsCount = signal(0);
  readonly loadedStations = signal<Station[]>([]);

  readonly previewForm = this.fb.nonNullable.group({
    operatorId: [1, [Validators.required]],
    distanceKm: [8, [Validators.required, Validators.min(0.1), Validators.max(500)]],
    previousJourneySpending: [0, [Validators.required, Validators.min(0)]],
    isTransfer: [false],
  });

  ngOnInit(): void {
    this.stationsService.getStations().subscribe({
      next: (stations) => {
        this.loadedStations.set(stations);
        this.stationsCount.set(stations.length);
      },
      error: () => {
        // Landing page stays responsive even if live stations cannot be reached
      },
    });
  }

  calculatePreview(): void {
    if (this.previewForm.invalid) return;
    const val = this.previewForm.getRawValue();
    const opStations = this.loadedStations().filter((s) => s.operatorId === val.operatorId);
    const originId = opStations[0]?.id ?? 1;
    const destinationId = opStations[1]?.id ?? 2;

    this.calculating.set(true);
    this.previewError.set(null);

    this.fareService
      .calculateFare({
        originStationId: originId,
        destinationStationId: destinationId,
        operatorId: val.operatorId,
        distanceKm: val.distanceKm,
        isTransfer: val.isTransfer,
        previousJourneySpending: val.previousJourneySpending,
      })
      .subscribe({
        next: (res) => {
          this.calculating.set(false);
          this.isLiveResult.set(true);
          this.previewFare.set(res);
        },
        error: (err) => {
          this.calculating.set(false);
          this.previewFare.set(null);
          this.previewError.set(parseApiError(err).message);
        },
      });
  }

  runSamplePreview(): void {
    const val = this.previewForm.getRawValue();
    const isMetro = val.operatorId === 1;
    const baseFare = isMetro ? 10 : 5;
    const perKm = isMetro ? 2 : 1.5;
    const maxTransfer = isMetro ? 10 : 5;
    const dailyCap = isMetro ? 100 : 60;

    const distanceFare = Number((val.distanceKm * perKm).toFixed(2));
    const originalFare = Number((baseFare + distanceFare).toFixed(2));
    const transferDiscount = val.isTransfer ? Math.min(maxTransfer, originalFare) : 0;
    const afterDiscount = Math.max(0, originalFare - transferDiscount);
    const remainingCap = Math.max(0, dailyCap - Math.max(0, val.previousJourneySpending));
    const finalFare = Number(Math.min(afterDiscount, remainingCap).toFixed(2));

    this.isLiveResult.set(false);
    this.previewError.set(null);
    this.previewFare.set({
      baseFare,
      distanceFare,
      transferDiscount,
      originalFare,
      finalFare,
      dailySpending: Number((Math.max(0, val.previousJourneySpending) + finalFare).toFixed(2)),
      dailyCap,
      message: 'Sample preview computed locally from published MetroLink rule structure (not a live API response).',
    });
  }
}
