import { Component, inject } from '@angular/core';
import {
  LucideCircleCheck,
  LucideCircleX,
  LucideInfo,
  LucideX,
} from '@lucide/angular';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [LucideCircleCheck, LucideCircleX, LucideInfo, LucideX],
  template: `
    <div class="toast-stack" aria-live="polite" aria-atomic="true">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast-item" [class]="'toast-item toast-' + toast.variant" role="status">
          <div class="toast-icon">
            @switch (toast.variant) {
              @case ('success') {
                <svg lucideCircleCheck [size]="18"></svg>
              }
              @case ('error') {
                <svg lucideCircleX [size]="18"></svg>
              }
              @default {
                <svg lucideInfo [size]="18"></svg>
              }
            }
          </div>
          <div class="toast-body">
            <div class="toast-title">{{ toast.title }}</div>
            @if (toast.message) {
              <div class="toast-msg">{{ toast.message }}</div>
            }
          </div>
          <button
            type="button"
            class="toast-close"
            (click)="toastService.dismiss(toast.id)"
            aria-label="Dismiss notification"
          >
            <svg lucideX [size]="15"></svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .toast-stack {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 1200;
        display: flex;
        flex-direction: column;
        gap: 10px;
        max-width: 380px;
        width: calc(100vw - 32px);
        pointer-events: none;
      }

      .toast-item {
        pointer-events: auto;
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 14px 14px 14px 16px;
        background: #ffffff;
        border-radius: 14px;
        border: 1px solid var(--ml-border);
        box-shadow: var(--ml-shadow-lg);
        animation: toastIn 220ms var(--ml-ease);
      }

      .toast-success {
        border-left: 4px solid #10b981;
      }
      .toast-success .toast-icon {
        color: #059669;
      }

      .toast-error {
        border-left: 4px solid #ef4444;
      }
      .toast-error .toast-icon {
        color: #dc2626;
      }

      .toast-warning {
        border-left: 4px solid #f59e0b;
      }
      .toast-warning .toast-icon {
        color: #d97706;
      }

      .toast-info {
        border-left: 4px solid var(--ml-cyan-500);
      }
      .toast-info .toast-icon {
        color: var(--ml-cyan-600);
      }

      .toast-icon {
        flex-shrink: 0;
        margin-top: 2px;
        display: flex;
      }

      .toast-body {
        flex: 1;
        min-width: 0;
      }

      .toast-title {
        font-size: 13.5px;
        font-weight: 700;
        color: var(--ml-text-900);
      }

      .toast-msg {
        margin-top: 2px;
        font-size: 12.5px;
        color: var(--ml-text-500);
        word-break: break-word;
      }

      .toast-close {
        background: transparent;
        border: none;
        padding: 4px;
        border-radius: 6px;
        color: var(--ml-text-400);
        cursor: pointer;
        display: inline-flex;
      }

      .toast-close:hover {
        background: var(--ml-bg);
        color: var(--ml-text-700);
      }

      @keyframes toastIn {
        from {
          opacity: 0;
          transform: translateX(16px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
    `,
  ],
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
