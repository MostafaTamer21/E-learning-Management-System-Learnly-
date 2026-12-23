import { Component, Input } from '@angular/core';

/** Page title with a place for action buttons (content projection, Lab 4). */
@Component({
  selector: 'app-page-header',
  standalone: false,
  template: `
    <div class="page-header">
      <div>
        <h1>{{ title }}</h1>
        @if (subtitle) { <p class="muted">{{ subtitle }}</p> }
      </div>
      <div class="actions"><ng-content></ng-content></div>
    </div>
  `,
})
export class PageHeaderComponent {
  @Input() title = '';
  @Input() subtitle = '';
}
