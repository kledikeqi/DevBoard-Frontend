import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ProjectService } from '../../../core/services/project.service';
import { TeamService } from '../../../core/services/team.service';
import { ToastService } from '../../../core/services/toast.service';
import { Team } from '../../../core/models/team.model';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';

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
    MatSelectModule
  ],
  template: `
    <div class="create-project-container">
      <mat-card class="form-card">
        <mat-card-header>
          <button mat-icon-button (click)="goBack()"><mat-icon>arrow_back</mat-icon></button>
          <mat-card-title>Create New Project</mat-card-title>
        </mat-card-header>
        
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Select Team *</mat-label>
              <mat-select formControlName="teamId">
                <mat-option *ngFor="let team of teams" [value]="team.id">
                  {{ team.name }}
                </mat-option>
              </mat-select>
              <mat-error *ngIf="form.get('teamId')?.hasError('required')">Please select a team</mat-error>
            </mat-form-field>

            <!-- Project Name -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Project Name *</mat-label>
              <input matInput formControlName="name" placeholder="e.g., DevBoard Redesign">
              <mat-error *ngIf="form.get('name')?.hasError('required')">Name is required</mat-error>
            </mat-form-field>

            <!-- Project Key -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Project Key *</mat-label>
              <input matInput formControlName="key" placeholder="e.g., DEV" uppercase>
              <mat-error *ngIf="form.get('key')?.hasError('required')">Key is required</mat-error>
              <mat-error *ngIf="form.get('key')?.hasError('pattern')">Use uppercase letters only</mat-error>
            </mat-form-field>

            <!-- Description -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description</mat-label>
              <textarea matInput formControlName="description" rows="3"></textarea>
            </mat-form-field>

          </form>
        </mat-card-content>

        <mat-card-actions class="form-actions">
          <button mat-button type="button" (click)="goBack()">Cancel</button>
          <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || isLoading">
            <mat-spinner diameter="20" *ngIf="isLoading"></mat-spinner>
            <span *ngIf="!isLoading">Create Project</span>
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .create-project-container { display: flex; justify-content: center; align-items: center; min-height: 100vh; padding: 24px; background: #f8f9fa; }
    .form-card { width: 100%; max-width: 500px; }
    .full-width { width: 100%; margin-bottom: 16px; }
    .form-actions { justify-content: flex-end; gap: 8px; padding: 16px 24px 24px; }
  `]
})
export class CreateProjectComponent implements OnInit {
  private fb = inject(FormBuilder);
  private projectService = inject(ProjectService);
  private teamService = inject(TeamService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isLoading = false;
  teams: Team[] = [];

  form = this.fb.group({
    teamId: ['', Validators.required],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    key: ['', [Validators.required, Validators.maxLength(10), Validators.pattern(/^[A-Z0-9]+$/)]],
    description: ['', [Validators.maxLength(500)]]
  });

  ngOnInit() {
    this.teamService.getAll().subscribe({
      next: (teams) => {
        this.teams = teams;
        if (teams.length === 1) {
          this.form.patchValue({ teamId: teams[0].id });
        }
      },
      error: () => this.toast.error('Failed to load teams')
    });

    this.form.get('key')?.valueChanges.subscribe(value => {
      if (value) this.form.patchValue({ key: value.toUpperCase() }, { emitEvent: false });
    });
  }

  goBack() { this.router.navigate(['..'], { relativeTo: this.route }); }

  onSubmit() {
    if (this.form.invalid) return;
    this.isLoading = true;

    const { teamId, name, key, description } = this.form.value;
    
    this.projectService.create(teamId!, { name: name!, key: key!, description: description || '' })
      .subscribe({
        next: (project) => {
          this.toast.success(`Project "${project.name}" created!`);
          this.router.navigate(['/projects', project.id]);
        },
        error: (err) => {
          this.isLoading = false;
          this.toast.error(err.error?.message || 'Failed to create project');
        }
      });
  }
}