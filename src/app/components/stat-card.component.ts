import { Component, Input } from '@angular/core';

/** Number card for the dashboards. The data comes from the parent with @Input (Lab 4). */
@Component({
  selector: 'app-stat-card',
  standalone: false,
  template: `
    <div class="stat-card">
      <div class="stat-icon"><mat-icon>{{ icon }}</mat-icon></div>
      <div>
        <div class="stat-value">{{ value }}</div>
        <div class="muted">{{ label }}</div>
      </div>
    </div>
  `,
})
export class StatCardComponent {
  @Input() label = '';
  @Input() value: number | string = 0;
  @Input() icon = 'insights';
}
