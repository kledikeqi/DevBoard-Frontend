import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { Store } from '@ngrx/store';
import { AppState } from '../../../store/app.state';
import { ProjectsActions } from '../../../store/projects/projects.actions';
import { selectProjectsLoading } from '../../../store/projects/projects.reducer';
import { TeamsActions } from '../../../store/teams/teams.actions';
import { selectTeams } from '../../../store/teams/teams.reducer';

@Component({
  selector: 'app-create-project',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatSelectModule,
  ],
  template: `
    <div class="create-container animate-in">
      <mat-card class="form-card">
        <div class="card-header">
          <button mat-icon-button (click)="goBack()"><mat-icon>arrow_back</mat-icon></button>
          <div>
            <h2>Create New Project</h2>
            <p>Projects help you organize tasks within a team.</p>
          </div>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Team *</mat-label>
            <mat-select formControlName="teamId">
              <mat-option *ngFor="let team of teams$ | async" [value]="team.id">{{ team.name }}</mat-option>
            </mat-select>
            <mat-error>Please select a team</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Project Name *</mat-label>
            <input matInput formControlName="name" placeholder="e.g., DevBoard Redesign">
            <mat-error>Name is required</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Project Key *</mat-label>
            <input matInput formControlName="key" placeholder="e.g., DEV" maxlength="10">
            <mat-error *ngIf="form.get('key')?.hasError('required')">Key is required</mat-error>
            <mat-error *ngIf="form.get('key')?.hasError('pattern')">Uppercase letters and numbers only</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Description</mat-label>
            <textarea matInput formControlName="description" rows="3" placeholder="Brief project description..."></textarea>
          </mat-form-field>

          <div class="form-actions">
            <button mat-button type="button" (click)="goBack()">Cancel</button>
            <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || (loading$ | async)">
              <mat-spinner *ngIf="loading$ | async" diameter="20"></mat-spinner>
              <span *ngIf="!(loading$ | async)">Create Project</span>
            </button>
          </div>
        </form>
      </mat-card>
    </div>
  `,
  styles: [`
    .create-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: calc(100vh - 56px);
      padding: 24px;
    }
    .form-card {
      width: 100%;
      max-width: 520px;
      border-radius: 16px;
      padding: 32px;
    }
    .card-header {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 24px;
    }
    .card-header h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; }
    .card-header p { margin: 0; font-size: 13px; color: #64748b; }
    .full-width { width: 100%; margin-bottom: 8px; }
    .form-actions { display: flex; justify-content: flex-end; gap: 8px; padding-top: 8px; }
  `],
})
export class CreateProjectComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store<AppState>);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  teams$ = this.store.select(selectTeams);
  loading$ = this.store.select(selectProjectsLoading);

  form = this.fb.group({
    teamId: ['', Validators.required],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    key: ['', [Validators.required, Validators.maxLength(10), Validators.pattern(/^[A-Z0-9]+$/)]],
    description: ['', Validators.maxLength(500)],
  });

  ngOnInit() {
    this.store.dispatch(TeamsActions.loadTeams());
    this.form.get('key')?.valueChanges.subscribe((value) => {
      if (value) this.form.patchValue({ key: value.toUpperCase() }, { emitEvent: false });
    });
  }

  goBack() { this.router.navigate(['..'], { relativeTo: this.route }); }

  onSubmit() {
    if (this.form.invalid) return;
    const { teamId, name, key, description } = this.form.value;
    this.store.dispatch(
      ProjectsActions.createProject({
        teamId: teamId!,
        name: name!,
        key: key!,
        description: description || undefined,
      }),
    );
  }
}
