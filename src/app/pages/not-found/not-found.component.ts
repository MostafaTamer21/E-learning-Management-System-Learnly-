import { Component } from '@angular/core';

@Component({
  selector: 'app-not-found',
  standalone: false,
  template: `
    <div class="empty full-page">
      <mat-icon>explore_off</mat-icon>
      <h2>Page not found</h2>
      <a mat-flat-button color="primary" routerLink="/dashboard">Back to dashboard</a>
    </div>
  `,
})
export class NotFoundComponent {}
