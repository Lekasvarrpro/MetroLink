import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideArrowRight,
  LucideBus,
  LucideCircleX,
  LucideFunnel,
  LucideRefreshCw,
  LucideRoute,
  LucideSearch,
  LucideTrainFront,
} from '@lucide/angular';
import { AuthService } from '../../core/services/auth.service';
import { StationsService } from '../../core/services/stations.service';
import { parseApiError } from '../../core/services/api-error.util';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { Station } from '../../shared/models/api.models';

@Component({
  selector: 'app-stations',
  standalone: true,
  imports: [
    FormsModule,
    StatusBadgeComponent,
    EmptyStateComponent,
    LucideSearch,
    LucideFunnel,
    LucideRefreshCw,
    LucideTrainFront,
    LucideBus,
    LucideRoute,
    LucideArrowRight,
    LucideCircleX,
  ],
  template: `
    <div class="stations-page ml-page-enter" [class.public-pad]="!isPortalRoute()">
      <div class="page-head">
        <div>
          <span class="page-kicker">Transit Network</span>
          <h1>Stations Directory</h1>
          <p class="page-sub">
            Browse all active transit stations served by the MetroLink Stations API.
          </p>
        </div>

        <button
          type="button"
          class="ml-btn ml-btn-secondary"
          (click)="loadStations()"
          [disabled]="loading()"
        >
          <svg lucideRefreshCw [size]="16" [class.ml-spin]="loading()"></svg>
          <span>Refresh Stations</span>
        </button>
      </div>

      <!-- Filter Bar -->
      <div class="ml-card filter-bar">
        <div class="search-box">
          <span class="search-icon"><svg lucideSearch [size]="17"></svg></span>
          <input
            type="search"
            class="ml-input has-icon"
            [ngModel]="searchTerm()"
            (ngModelChange)="searchTerm.set($event)"
            placeholder="Search by station name or code (e.g. Rajiv Chowk, DMRC-RC)..."
            aria-label="Search stations"
          />
        </div>

        <div class="operator-filter">
          <span class="filter-label">
            <svg lucideFunnel [size]="15"></svg>
            <span>Operator:</span>
          </span>
          <select
            class="ml-select op-select"
            [ngModel]="selectedOperator()"
            (ngModelChange)="selectedOperator.set($event)"
            aria-label="Filter by operator"
          >
            <option value="all">All Operators ({{ stations().length }})</option>
            @for (opId of operatorIds(); track opId) {
              <option [value]="opId">
                {{ stationsService.getOperatorSummary(opId).label }}
              </option>
            }
          </select>
        </div>
      </div>

      <!-- Content States -->
      @if (loading()) {
        <div class="stations-grid">
          @for (item of [1, 2, 3, 4, 5, 6]; track item) {
            <div class="ml-card station-card">
              <div class="ml-skeleton skel-title"></div>
              <div class="ml-skeleton skel-line"></div>
              <div class="ml-skeleton skel-btn"></div>
            </div>
          }
        </div>
      } @else if (errorMessage()) {
        <div class="ml-card error-card">
          <div class="ml-alert ml-alert-danger">
            <svg lucideCircleX [size]="20"></svg>
            <div>
              <strong>Unable to load stations</strong>
              <p class="err-detail">{{ errorMessage() }}</p>
            </div>
          </div>
          <div class="err-actions">
            <button type="button" class="ml-btn ml-btn-primary ml-btn-sm" (click)="loadStations()">
              Retry Request
            </button>
          </div>
        </div>
      } @else if (filteredStations().length === 0) {
        <app-empty-state
          title="No stations match your filters"
          description="Try clearing the search query or switching to All Operators."
        >
          <button
            type="button"
            class="ml-btn ml-btn-secondary ml-btn-sm"
            (click)="resetFilters()"
          >
            Clear Filters
          </button>
        </app-empty-state>
      } @else {
        <div class="stations-layout">
          <div class="stations-grid">
            @for (station of filteredStations(); track station.id) {
              <article
                class="ml-card ml-card-interactive station-card"
                [class.is-selected]="selectedStation()?.id === station.id"
                (click)="selectedStation.set(station)"
              >
                <div class="station-top">
                  <div class="station-icon" [class.is-bus]="getMode(station) === 'Bus'">
                    @if (getMode(station) === 'Bus') {
                      <svg lucideBus [size]="19"></svg>
                    } @else {
                      <svg lucideTrainFront [size]="19"></svg>
                    }
                  </div>
                  <app-status-badge [status]="getMode(station)" />
                </div>

                <h2 class="station-name">{{ station.name }}</h2>

                <div class="station-meta-row">
                  <span class="ml-mono code-chip">{{ station.code }}</span>
                  <span class="op-text">Operator #{{ station.operatorId }}</span>
                </div>

                <div class="station-foot">
                  <span class="id-text">Station ID: #{{ station.id }}</span>
                  <button
                    type="button"
                    class="ml-btn ml-btn-ghost ml-btn-sm"
                    (click)="planFromStation(station, $event)"
                  >
                    <span>Plan Trip</span>
                    <svg lucideArrowRight [size]="14"></svg>
                  </button>
                </div>
              </article>
            }
          </div>

          @if (selectedStation(); as st) {
            <aside class="ml-card detail-panel">
              <div class="detail-head">
                <span class="page-kicker">Station Details</span>
                <h2>{{ st.name }}</h2>
                <span class="ml-mono code-chip">{{ st.code }}</span>
              </div>

              <dl class="detail-list">
                <div class="dl-row">
                  <dt>Station ID</dt>
                  <dd class="ml-mono">#{{ st.id }}</dd>
                </div>
                <div class="dl-row">
                  <dt>Operator ID</dt>
                  <dd class="ml-mono">#{{ st.operatorId }}</dd>
                </div>
                <div class="dl-row">
                  <dt>Inferred Mode</dt>
                  <dd><app-status-badge [status]="getMode(st)" /></dd>
                </div>
                <div class="dl-row">
                  <dt>API Fields</dt>
                  <dd class="dl-note">id, name, code, operatorId</dd>
                </div>
              </dl>

              <p class="detail-api-note">
                Note: Station coordinates and street address are not included in the current
                <code>GET /api/Stations</code> DTO projection.
              </p>

              <div class="detail-actions">
                <button
                  type="button"
                  class="ml-btn ml-btn-primary"
                  (click)="planFromStation(st)"
                >
                  <svg lucideRoute [size]="16"></svg>
                  <span>Use as Origin in Planner</span>
                </button>
              </div>
            </aside>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .stations-page {
        display: flex;
        flex-direction: column;
        gap: 22px;
      }

      .public-pad {
        max-width: 1240px;
        margin: 0 auto;
        padding: 36px 24px 0;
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

      .filter-bar {
        padding: 16px;
        display: flex;
        align-items: center;
        gap: 16px;
        flex-wrap: wrap;
      }

      .search-box {
        flex: 1;
        min-width: 240px;
        position: relative;
        display: flex;
        align-items: center;
      }

      .search-icon {
        position: absolute;
        left: 13px;
        color: var(--ml-text-400);
        display: inline-flex;
        pointer-events: none;
      }

      .operator-filter {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .filter-label {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 13px;
        font-weight: 600;
        color: var(--ml-text-700);
      }

      .op-select {
        min-width: 220px;
      }

      .stations-layout {
        display: grid;
        grid-template-columns: 1fr 330px;
        gap: 20px;
        align-items: start;
      }

      .stations-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 16px;
      }

      .station-card {
        padding: 20px;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .station-card.is-selected {
        border-color: var(--ml-blue-500);
        box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
      }

      .station-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .station-icon {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: var(--ml-info-bg);
        color: var(--ml-info-text);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .station-icon.is-bus {
        background: var(--ml-warning-bg);
        color: var(--ml-warning-text);
      }

      .station-name {
        font-size: 17px;
        font-weight: 700;
      }

      .station-meta-row {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .code-chip {
        display: inline-block;
        padding: 3px 8px;
        border-radius: 6px;
        background: var(--ml-bg);
        border: 1px solid var(--ml-border);
        font-size: 12px;
        font-weight: 600;
        color: var(--ml-navy-900);
      }

      .op-text {
        font-size: 12.5px;
        color: var(--ml-text-500);
      }

      .station-foot {
        margin-top: auto;
        padding-top: 10px;
        border-top: 1px solid var(--ml-border);
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .id-text {
        font-size: 12px;
        color: var(--ml-text-400);
      }

      .detail-panel {
        padding: 22px;
        position: sticky;
        top: 90px;
      }

      .detail-head {
        padding-bottom: 16px;
        border-bottom: 1px solid var(--ml-border);
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
      }

      .detail-head h2 {
        font-size: 20px;
      }

      .detail-list {
        margin: 16px 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .dl-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 13.5px;
      }

      .dl-row dt {
        color: var(--ml-text-500);
      }

      .dl-row dd {
        margin: 0;
        font-weight: 600;
        color: var(--ml-text-900);
      }

      .dl-note {
        font-size: 12px;
        color: var(--ml-text-500);
      }

      .detail-api-note {
        font-size: 12px;
        color: var(--ml-text-500);
        background: var(--ml-surface-muted);
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid var(--ml-border);
      }

      .detail-actions {
        margin-top: 16px;
        display: flex;
        flex-direction: column;
      }

      .error-card {
        padding: 22px;
      }

      .err-detail {
        margin-top: 4px;
        font-size: 13px;
      }

      .err-actions {
        margin-top: 14px;
      }

      .skel-title {
        height: 22px;
        width: 70%;
      }
      .skel-line {
        height: 16px;
        width: 45%;
      }
      .skel-btn {
        height: 32px;
        width: 100%;
        margin-top: 8px;
      }

      @media (max-width: 960px) {
        .stations-layout {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class StationsComponent implements OnInit {
  readonly stationsService = inject(StationsService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(true);
  readonly stations = signal<Station[]>([]);
  readonly errorMessage = signal<string | null>(null);

  readonly searchTerm = signal('');
  readonly selectedOperator = signal<string>('all');
  readonly selectedStation = signal<Station | null>(null);

  readonly operatorIds = computed(() => {
    const ids = new Set(this.stations().map((s) => s.operatorId));
    return Array.from(ids).sort((a, b) => a - b);
  });

  readonly filteredStations = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const op = this.selectedOperator();
    return this.stations().filter((st) => {
      const matchesOp = op === 'all' || String(st.operatorId) === String(op);
      const matchesTerm =
        !term || st.name.toLowerCase().includes(term) || st.code.toLowerCase().includes(term);
      return matchesOp && matchesTerm;
    });
  });

  isPortalRoute(): boolean {
    return this.router.url.startsWith('/app/');
  }

  ngOnInit(): void {
    this.loadStations();
  }

  loadStations(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.stationsService.getStations().subscribe({
      next: (data) => {
        this.loading.set(false);
        this.stations.set(data);
        if (data.length > 0 && !this.selectedStation()) {
          this.selectedStation.set(data[0]);
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(parseApiError(err).message);
      },
    });
  }

  getMode(station: Station): string {
    return this.stationsService.getOperatorSummary(station.operatorId, station.code).mode;
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.selectedOperator.set('all');
  }

  planFromStation(station: Station, event?: Event): void {
    event?.stopPropagation();
    const target = this.auth.isAuthenticated() ? '/app/planner' : '/auth/login';
    void this.router.navigate([target], {
      queryParams:
        target === '/app/planner'
          ? { originId: station.id, operatorId: station.operatorId }
          : { returnUrl: `/app/planner?originId=${station.id}&operatorId=${station.operatorId}` },
    });
  }
}
