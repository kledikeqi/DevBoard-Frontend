import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Store } from '@ngrx/store';
import { AppState } from '../../store/app.state';
import { ProjectsActions } from '../../store/projects/projects.actions';
import { selectProjects, selectProjectsLoading } from '../../store/projects/projects.reducer';
import { TeamsActions } from '../../store/teams/teams.actions';
import { selectTeams } from '../../store/teams/teams.reducer';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { TimeAgoPipe } from '../../shared/utils/date-format';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    PageHeaderComponent,
    EmptyStateComponent,
    TimeAgoPipe,
  ],
  template: `
    <div class="page-shell animate-in">
      <app-page-header
        eyebrow="Workspace"
        title="Projects"
        subtitle="Plan product work, group tasks, and keep delivery visible.">
        <button mat-raised-button color="primary" (click)="showCreateForm = !showCreateForm">
          <mat-icon>{{ showCreateForm ? 'close' : 'add' }}</mat-icon>
          {{ showCreateForm ? 'Cancel' : 'New Project' }}
        </button>
      </app-page-header>

      <!-- Create Form -->
      <div class="create-panel animate-in" *ngIf="showCreateForm">
        <h3>Create Project</h3>
        <form [formGroup]="form" (ngSubmit)="createProject()" class="create-form">
          <mat-form-field appearance="outline">
            <mat-label>Team</mat-label>
            <mat-select formControlName="teamId">
              <mat-option *ngFor="let team of teams$ | async" [value]="team.id">{{ team.name }}</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Project Name</mat-label>
            <input matInput formControlName="name" placeholder="e.g., DevBoard">
            <mat-error>Name is required</mat-error>
          </mat-form-field>
          <mat-form-field appearance="outline" class="key-field">
            <mat-label>Key</mat-label>
            <input matInput formControlName="key" maxlength="10" placeholder="DEV">
            <mat-error>Key is required</mat-error>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Description</mat-label>
            <textarea matInput formControlName="description" rows="2"></textarea>
          </mat-form-field>
          <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || (loading$ | async)">
            <mat-spinner *ngIf="loading$ | async" diameter="18"></mat-spinner>
            <mat-icon *ngIf="!(loading$ | async)">add</mat-icon>
            {{ (loading$ | async) ? 'Creating...' : 'Create' }}
          </button>
        </form>
      </div>

      <!-- Projects Grid -->
      <div class="projects-list">
        <div *ngIf="(loading$ | async) && projects.length === 0" class="loading-state">
          <mat-spinner diameter="32"></mat-spinner>
          <span>Loading projects...</span>
        </div>

        <app-empty-state
          *ngIf="!((loading$ | async)) && projects.length === 0"
          icon="folder_open"
          title="No projects yet"
          description="Create your first project to start organizing your work.">
        </app-empty-state>

        <div class="project-card animate-in" *ngFor="let project of projects; let i = index" [style.animation-delay]="(i * 50) + 'ms'">
          <div class="project-key" (click)="openProject(project)">
            {{ project.key }}
          </div>
          <div class="project-body" (click)="openProject(project)">
            <h3>{{ project.name }}</h3>
            <p>{{ project.description || 'No description provided.' }}</p>
            <span class="project-meta">Created {{ project.createdAt | timeAgo }}</span>
          </div>
          <div class="project-actions">
            <button mat-icon-button color="primary" (click)="openProject(project)" matTooltip="Open">
              <mat-icon>arrow_forward</mat-icon>
            </button>
            <button mat-icon-button (click)="deleteProject(project)" matTooltip="Delete">
              <mat-icon>delete_outline</mat-icon>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-shell { padding: 32px; max-width: 1200px; margin: 0 auto; }

    .create-panel {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 32px;
    }
    :host-context(.dark-theme) .create-panel {
      background: #1e1e2e;
      border-color: #313244;
    }
    .create-panel h3 { margin: 0 0 16px; font-size: 16px; font-weight: 600; }
    .create-form {
      display: grid;
      grid-template-columns: 1fr 1fr 120px;
      gap: 12px;
      align-items: start;
    }
    .create-form mat-form-field:last-of-type {
      grid-column: 1 / -1;
    }
    .create-form button {
      grid-column: 1 / -1;
      height: 48px;
      width: fit-content;
      justify-self: end;
    }

    .projects-list { display: flex; flex-direction: column; gap: 12px; }

    .project-card {
      display: flex;
      align-items: center;
      gap: 20px;
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      padding: 20px;
      transition: all 0.2s;
    }
    :host-context(.dark-theme) .project-card {
      background: #1e1e2e;
      border-color: #313244;
    }
    .project-card:hover {
      box-shadow: 0 4px 16px rgba(0,0,0,0.06);
      transform: translateY(-1px);
    }

    .project-key {
      width: 56px;
      height: 56px;
      border-radius: 14px;
      background: linear-gradient(135deg, #0f172a, #1e293b);
      color: white;
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 14px;
      flex-shrink: 0;
      cursor: pointer;
      transition: transform 0.2s;
    }
    .project-key:hover { transform: scale(1.05); }

    .project-body { flex: 1; min-width: 0; cursor: pointer; }
    .project-body h3 { margin: 0 0 4px; font-size: 16px; font-weight: 600; color: #0f172a; }
    :host-context(.dark-theme) .project-body h3 { color: #e2e8f0; }
    .project-body p {
      margin: 0 0 8px;
      font-size: 13px;
      color: #64748b;
      line-height: 1.5;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .project-meta { font-size: 11px; color: #94a3b8; }

    .project-actions { display: flex; gap: 4px; }

    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 48px;
      color: #64748b;
    }

    @media (max-width: 768px) {
      .create-form { grid-template-columns: 1fr; }
      .project-card { flex-direction: column; align-items: flex-start; }
    }
  `],
})
export class ProjectsComponent implements OnInit {
  private store = inject(Store<AppState>);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  projects: any[] = [];
  teams$ = this.store.select(selectTeams);
  loading$ = this.store.select(selectProjectsLoading);
  showCreateForm = false;

  form = this.fb.group({
    teamId: ['', Validators.required],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    key: ['', [Validators.required, Validators.maxLength(10)]],
    description: [''],
  });

  ngOnInit() {
    this.store.dispatch(ProjectsActions.loadProjects({}));
    this.store.dispatch(TeamsActions.loadTeams());
    this.store.select(selectProjects).subscribe((projects) => (this.projects = projects));
  }

  createProject() {
    if (this.form.invalid) return;
    const { teamId, name, key, description } = this.form.value;
    this.store.dispatch(
      ProjectsActions.createProject({
        teamId: teamId!,
        name: name!,
        key: key!.toUpperCase(),
        description: description || undefined,
      }),
    );
    this.form.reset();
    this.showCreateForm = false;
  }

  openProject(project: any) {
    this.router.navigate(['/projects', project.id]);
  }

  deleteProject(project: any) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Project',
        message: `Are you sure you want to delete "${project.name}"? All tasks in this project will be affected.`,
        confirmText: 'Delete',
        confirmColor: 'warn',
        icon: 'delete',
        variant: 'danger',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.store.dispatch(ProjectsActions.deleteProject({ id: project.id }));
      }
    });
  }
}
