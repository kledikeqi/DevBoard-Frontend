import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  template: `
    <div class="empty-state animate-in">
      <div class="empty-icon">
        <mat-icon>{{ icon }}</mat-icon>
      </div>
      <h3>{{ title }}</h3>
      <p *ngIf="description">{{ description }}</p>
      <ng-content></ng-content>
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px 24px;
      text-align: center;
      min-height: 280px;
    }
    .empty-icon {
      width: 72px;
      height: 72px;
      border-radius: 20px;
      background: linear-gradient(135deg, #ede9fe, #e0e7ff);
      display: grid;
      place-items: center;
      margin-bottom: 20px;
    }
    :host-context(.dark-theme) .empty-icon {
      background: linear-gradient(135deg, #312e81, #1e1b4b);
    }
    .empty-icon mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #6366f1;
    }
    h3 {
      margin: 0 0 8px;
      font-size: 18px;
      font-weight: 600;
      color: #1e293b;
    }
    :host-context(.dark-theme) h3 { color: #e2e8f0; }
    p {
      margin: 0 0 20px;
      font-size: 14px;
      color: #64748b;
      max-width: 320px;
    }
  `]
})
export class EmptyStateComponent {
  @Input() icon = 'inbox';
  @Input() title = 'Nothing here yet';
  @Input() description = '';
}
