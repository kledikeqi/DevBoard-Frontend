import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="confirm-dialog">
      <div class="dialog-icon" [class]="data.variant || 'danger'">
        <mat-icon>{{ data.icon || 'warning' }}</mat-icon>
      </div>
      <h2 mat-dialog-title>{{ data.title }}</h2>
      <mat-dialog-content>
        <p>{{ data.message }}</p>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close>Cancel</button>
        <button mat-flat-button [color]="data.confirmColor || 'warn'" [mat-dialog-close]="true">
          {{ data.confirmText || 'Delete' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .confirm-dialog { padding: 24px; text-align: center; }
    .dialog-icon {
      width: 56px;
      height: 56px;
      border-radius: 16px;
      display: grid;
      place-items: center;
      margin: 0 auto 16px;
    }
    .dialog-icon.danger {
      background: #fef2f2;
    }
    .dialog-icon.danger mat-icon { color: #dc2626; }
    .dialog-icon.warning {
      background: #fffbeb;
    }
    .dialog-icon.warning mat-icon { color: #d97706; }
    .dialog-icon.info {
      background: #eff6ff;
    }
    .dialog-icon.info mat-icon { color: #2563eb; }

    h2 { margin: 0 0 8px; font-size: 18px; font-weight: 600; text-align: center; }
    p { margin: 0; color: #64748b; font-size: 14px; text-align: center; }
    mat-dialog-actions { padding: 16px 0 0; gap: 8px; }
  `]
})
export class ConfirmDialogComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: {
      title: string;
      message: string;
      confirmText?: string;
      confirmColor?: string;
      icon?: string;
      variant?: 'danger' | 'warning' | 'info';
    }
  ) {}
}
