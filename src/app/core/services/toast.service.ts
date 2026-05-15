import { Injectable, inject } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private snackBar = inject(MatSnackBar);

  private defaultConfig: MatSnackBarConfig = {
    duration: 3000,
    horizontalPosition: 'end',
    verticalPosition: 'top',
    panelClass: ['devboard-toast']
  };

  success(message: string) {
    this.snackBar.open(message, '✓', { ...this.defaultConfig, panelClass: ['devboard-toast', 'toast-success'] });
  }

  error(message: string) {
    this.snackBar.open(message, '✕', { ...this.defaultConfig, panelClass: ['devboard-toast', 'toast-error'] });
  }

  warning(message: string) {
    this.snackBar.open(message, '⚠', { ...this.defaultConfig, panelClass: ['devboard-toast', 'toast-warning'] });
  }

  info(message: string) {
    this.snackBar.open(message, 'ℹ', { ...this.defaultConfig, panelClass: ['devboard-toast', 'toast-info'] });
  }
}