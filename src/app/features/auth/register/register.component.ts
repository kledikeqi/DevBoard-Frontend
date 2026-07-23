import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { Store } from '@ngrx/store';
import { AppState } from '../../../store/app.state';
import { AuthActions } from '../../../store/auth/auth.actions';
import { selectAuthLoading } from '../../../store/auth/auth.reducer';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    CommonModule,
    RouterLink,
    MatProgressSpinnerModule,
    MatIconModule,
  ],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card animate-in">
        <div class="auth-logo">
          <div class="logo-icon">
            <mat-icon>developer_board</mat-icon>
          </div>
          <h1>Create Account</h1>
          <p>Join DevBoard and start collaborating</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="name-row">
            <mat-form-field appearance="outline">
              <mat-label>First Name</mat-label>
              <input matInput formControlName="firstName">
              <mat-error>Required</mat-error>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Last Name</mat-label>
              <input matInput formControlName="lastName">
              <mat-error>Required</mat-error>
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Email</mat-label>
            <input matInput formControlName="email" type="email" autocomplete="email">
            <mat-icon matPrefix>mail_outline</mat-icon>
            <mat-error *ngIf="form.get('email')?.hasError('required')">Email is required</mat-error>
            <mat-error *ngIf="form.get('email')?.hasError('email')">Enter a valid email</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Password</mat-label>
            <input matInput formControlName="password" type="password" autocomplete="new-password">
            <mat-icon matPrefix>lock_outline</mat-icon>
            <mat-error *ngIf="form.get('password')?.hasError('required')">Password is required</mat-error>
            <mat-error *ngIf="form.get('password')?.hasError('minlength')">At least 6 characters</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Confirm Password</mat-label>
            <input matInput formControlName="confirmPassword" type="password">
            <mat-icon matPrefix>lock_outline</mat-icon>
            <mat-error *ngIf="form.get('confirmPassword')?.hasError('required')">Confirm your password</mat-error>
          </mat-form-field>

          <button mat-raised-button color="primary" class="submit-btn" [disabled]="form.invalid || (loading$ | async)">
            <mat-spinner *ngIf="loading$ | async" diameter="20"></mat-spinner>
            <span *ngIf="!(loading$ | async)">Create Account</span>
          </button>
        </form>

        <div class="auth-footer">
          <span>Already have an account?</span>
          <a routerLink="/auth/login">Sign in</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 24px;
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%);
      position: relative;
      overflow: hidden;
    }
    .auth-wrapper::before {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 50%);
      animation: pulse 8s ease-in-out infinite;
    }
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.1); }
    }

    .auth-card {
      width: 100%;
      max-width: 480px;
      background: white;
      border-radius: 20px;
      padding: 40px 32px 32px;
      box-shadow: 0 25px 60px rgba(0,0,0,0.3);
      position: relative;
      z-index: 1;
    }

    .auth-logo { text-align: center; margin-bottom: 32px; }
    .logo-icon {
      width: 56px;
      height: 56px;
      border-radius: 16px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      display: inline-grid;
      place-items: center;
      margin-bottom: 16px;
    }
    .logo-icon mat-icon { color: white; font-size: 28px; }
    .auth-logo h1 { margin: 0 0 4px; font-size: 24px; font-weight: 700; color: #0f172a; }
    .auth-logo p { margin: 0; font-size: 14px; color: #64748b; }

    .name-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .full-width { width: 100%; margin-bottom: 8px; }

    .submit-btn {
      width: 100%;
      height: 48px;
      font-size: 15px;
      font-weight: 600;
      border-radius: 12px;
      margin-top: 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .auth-footer {
      text-align: center;
      margin-top: 24px;
      font-size: 14px;
      color: #64748b;
    }
    .auth-footer a {
      color: #6366f1;
      text-decoration: none;
      font-weight: 600;
      margin-left: 4px;
    }
    .auth-footer a:hover { text-decoration: underline; }
  `],
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private store = inject(Store<AppState>);

  loading$ = this.store.select(selectAuthLoading);

  form = this.fb.group(
    {
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    },
  );

  onSubmit() {
    if (this.form.invalid) return;
    const { email, password, confirmPassword, firstName, lastName } = this.form.value;
    if (password !== confirmPassword) return;
    this.store.dispatch(
      AuthActions.register({ email: email!, password: password!, firstName: firstName!, lastName: lastName! }),
    );
  }
}
