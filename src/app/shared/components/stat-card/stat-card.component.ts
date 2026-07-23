import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="stat-card animate-in" [style.animation-delay]="animationDelay">
      <div class="stat-icon" [style.background]="gradient">
        <mat-icon>{{ icon }}</mat-icon>
      </div>
      <div class="stat-info">
        <span class="stat-value">{{ value }}</span>
        <span class="stat-label">{{ label }}</span>
      </div>
      <div class="stat-trend" *ngIf="trend">
        <mat-icon [class]="trend > 0 ? 'trend-up' : 'trend-down'">
          {{ trend > 0 ? 'trending_up' : 'trending_down' }}
        </mat-icon>
        <span [class]="trend > 0 ? 'trend-up' : 'trend-down'">{{ trend > 0 ? '+' : '' }}{{ trend }}%</span>
      </div>
    </div>
  `,
  styles: [`
    .stat-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      transition: all 0.2s;
    }
    .stat-card:hover {
      box-shadow: 0 4px 16px rgba(0,0,0,0.06);
      transform: translateY(-1px);
    }
    :host-context(.dark-theme) .stat-card {
      background: #1e1e2e;
      border-color: #313244;
    }
    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .stat-icon mat-icon { color: white; font-size: 22px; width: 22px; height: 22px; }
    .stat-info { display: flex; flex-direction: column; flex: 1; }
    .stat-value { font-size: 24px; font-weight: 700; color: #0f172a; letter-spacing: -0.5px; }
    :host-context(.dark-theme) .stat-value { color: #f1f5f9; }
    .stat-label { font-size: 12px; color: #94a3b8; margin-top: 2px; font-weight: 500; }
    .stat-trend {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      font-weight: 600;
    }
    .stat-trend mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .trend-up { color: #059669; }
    .trend-down { color: #dc2626; }
  `]
})
export class StatCardComponent {
  @Input() icon = 'analytics';
  @Input() value: string | number = 0;
  @Input() label = '';
  @Input() gradient = 'linear-gradient(135deg, #6366f1, #8b5cf6)';
  @Input() trend: number | null = null;
  @Input() animationDelay = '0ms';
}
