import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="ml-badge" [class]="badgeClass()">{{ label() || status() }}</span>`,
})
export class StatusBadgeComponent {
  readonly status = input.required<string>();
  readonly label = input<string>('');

  readonly badgeClass = computed(() => {
    const s = this.status().toLowerCase();
    if (s === 'active' || s === 'completed' || s === 'credit') {
      return 'ml-badge-success';
    }
    if (s === 'inprogress' || s === 'metro') {
      return 'ml-badge-info';
    }
    if (s === 'planned' || s === 'bus') {
      return 'ml-badge-warning';
    }
    if (s === 'used' || s === 'expired' || s === 'debit') {
      return 'ml-badge-neutral';
    }
    if (s === 'failed' || s === 'error') {
      return 'ml-badge-danger';
    }
    return 'ml-badge-neutral';
  });
}
