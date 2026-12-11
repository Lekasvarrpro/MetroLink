import { Component, input } from '@angular/core';
import { LucideInfo } from '@lucide/angular';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [LucideInfo],
  template: `
    <div class="empty-box">
      <div class="empty-icon">
        <svg lucideInfo [size]="22"></svg>
      </div>
      <h3 class="empty-title">{{ title() }}</h3>
      <p class="empty-desc">{{ description() }}</p>
      <div class="empty-actions">
        <ng-content />
      </div>
    </div>
  `,
  styles: [
    `
      .empty-box {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: 36px 24px;
        border: 1px dashed var(--ml-border-strong);
        border-radius: var(--ml-radius-lg);
        background: var(--ml-surface-muted);
      }

      .empty-icon {
        width: 46px;
        height: 46px;
        border-radius: 12px;
        background: var(--ml-blue-50);
        color: var(--ml-blue-600);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 12px;
      }

      .empty-title {
        font-size: 16px;
        font-weight: 700;
        color: var(--ml-text-900);
      }

      .empty-desc {
        margin-top: 6px;
        font-size: 13.5px;
        color: var(--ml-text-500);
        max-width: 440px;
      }

      .empty-actions {
        margin-top: 16px;
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
        justify-content: center;
      }
    `,
  ],
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}
