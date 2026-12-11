import { Injectable, signal } from '@angular/core';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  variant: ToastVariant;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly _toasts = signal<ToastItem[]>([]);
  readonly toasts = this._toasts.asReadonly();

  show(title: string, message?: string, variant: ToastVariant = 'info', durationMs = 4500): void {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const item: ToastItem = { id, title, message, variant };
    this._toasts.update((list) => [...list, item]);

    if (durationMs > 0) {
      setTimeout(() => this.dismiss(id), durationMs);
    }
  }

  success(title: string, message?: string): void {
    this.show(title, message, 'success');
  }

  error(title: string, message?: string): void {
    this.show(title, message, 'error', 6500);
  }

  warning(title: string, message?: string): void {
    this.show(title, message, 'warning', 5500);
  }

  info(title: string, message?: string): void {
    this.show(title, message, 'info');
  }

  dismiss(id: string): void {
    this._toasts.update((list) => list.filter((item) => item.id !== id));
  }
}
