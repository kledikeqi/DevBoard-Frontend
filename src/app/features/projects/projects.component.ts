import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectorRef} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { Project } from '../../core/models/project.model';
import { Team } from '../../core/models/team.model';
import { ProjectService } from '../../core/services/project.service';
import { TeamService } from '../../core/services/team.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatSnackBarModule
  ],
  template: `
    <main class="page-shell">
      <section class="page-header">
        <div>
          <p class="eyebrow">Workspace</p>
          <h1>Projects</h1>
          <p class="subtitle">Plan product work, group tasks, and keep delivery visible.</p>
        </div>
      </section>

      <section class="project-grid">
        <mat-card class="create-card">
          <mat-card-header>
            <mat-card-title>Create project</mat-card-title>
            <mat-card-subtitle>Projects are created inside your team workspace.</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="createProject()" class="project-form">
              <mat-form-field appearance="outline">
                <mat-label>Team</mat-label>
                <mat-select formControlName="teamId">
                  <mat-option *ngFor="let team of teams" [value]="team.id">{{ team.name }}</mat-option>
                </mat-select>
              </mat-form-field>

              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Name</mat-label>
                  <input matInput formControlName="name" placeholder="DevBoard">
                </mat-form-field>
                <mat-form-field appearance="outline" class="key-field">
                  <mat-label>Key</mat-label>
                  <input matInput formControlName="key" maxlength="10" placeholder="DEV">
                </mat-form-field>
              </div>

              <mat-form-field appearance="outline">
                <mat-label>Description</mat-label>
                <textarea matInput formControlName="description" rows="3"></textarea>
              </mat-form-field>

              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || saving">
                <mat-spinner *ngIf="saving" diameter="18"></mat-spinner>
                <mat-icon *ngIf="!saving">add</mat-icon>
                <span>{{ saving ? 'Creating...' : 'Create project' }}</span>
              </button>
            </form>
          </mat-card-content>
        </mat-card>

        <section class="project-list">
          <div *ngIf="loading" class="state">
            <mat-spinner diameter="32"></mat-spinner>
            <span>Loading projects...</span>
          </div>

          <div *ngIf="!loading && projects.length === 0" class="state empty">
            <mat-icon>folder_open</mat-icon>
            <span>No projects yet. Create the first one to start the board.</span>
          </div>

          <mat-card *ngFor="let project of projects" class="project-card">
            <mat-card-content>
              <div class="project-key">{{ project.key }}</div>
              <div class="project-body">
                <h2>{{ project.name }}</h2>
                <p>{{ project.description || 'No description yet.' }}</p>
                <span>Created {{ project.createdAt | date:'mediumDate' }}</span>
              </div>
              <button mat-icon-button aria-label="Open project tasks" (click)="openTasks(project)">
                <mat-icon>arrow_forward</mat-icon>
              </button>
            </mat-card-content>
          </mat-card>
        </section>
      </section>
    </main>
  `,
  styles: [`
    .page-shell { min-height: 100vh; padding: 28px; background: #f6f7fb; color: #192033; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-end; margin: 0 auto 24px; max-width: 1180px; }
    .eyebrow { margin: 0 0 6px; font-size: 12px; font-weight: 700; color: #4f46e5; text-transform: uppercase; }
    h1 { margin: 0; font-size: 32px; font-weight: 700; letter-spacing: 0; }
    .subtitle { margin: 8px 0 0; color: #667085; }
    .project-grid { display: grid; grid-template-columns: 380px 1fr; gap: 24px; max-width: 1180px; margin: 0 auto; align-items: start; }
    mat-card { border-radius: 8px; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08); }
    .project-form { display: flex; flex-direction: column; gap: 12px; padding-top: 12px; }
    .form-row { display: grid; grid-template-columns: 1fr 110px; gap: 12px; }
    button[type="submit"] { height: 44px; display: inline-flex; align-items: center; gap: 8px; justify-content: center; }
    .project-list { display: grid; gap: 14px; }
    .project-card mat-card-content { display: grid; grid-template-columns: 72px 1fr 44px; gap: 18px; align-items: center; padding: 18px; }
    .project-key { width: 56px; height: 56px; border-radius: 8px; display: grid; place-items: center; background: #111827; color: #fff; font-weight: 800; }
    .project-body h2 { margin: 0; font-size: 18px; font-weight: 700; }
    .project-body p { margin: 4px 0 10px; color: #667085; }
    .project-body span { font-size: 12px; color: #98a2b3; }
    .state { min-height: 220px; display: grid; place-items: center; gap: 10px; color: #667085; background: #fff; border: 1px dashed #d0d5dd; border-radius: 8px; }
    .empty mat-icon { font-size: 36px; width: 36px; height: 36px; color: #98a2b3; }
    @media (max-width: 860px) {
      .page-shell { padding: 18px; }
      .project-grid { grid-template-columns: 1fr; }
      .form-row { grid-template-columns: 1fr; }
      .project-card mat-card-content { grid-template-columns: 56px 1fr 40px; gap: 12px; }
    }
  `]
})
export class ProjectsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private projectService = inject(ProjectService);
  private teamService = inject(TeamService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  projects: Project[] = [];
  teams: Team[] = [];
  loading = true;
  saving = false;

  form = this.fb.group({
    teamId: ['', Validators.required],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    key: ['', [Validators.required, Validators.maxLength(10)]],
    description: ['']
  });

  ngOnInit() {
    this.loadTeams();
    this.loadProjects();
  }

  loadTeams() {
    this.teamService.getAll().subscribe({
      next: teams => {
        this.teams = teams;
        if (teams.length > 0 && !this.form.value.teamId) {
          this.form.patchValue({ teamId: teams[0].id });
        }
      },
      error: () => this.toast.error('Could not load teams')
    });
  }

  loadProjects() {
    this.loading = true;
    this.projectService.getAll().subscribe({
      next: projects => {
        this.projects = projects;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.projects = [];
        this.loading = false;
        this.toast.error('Could not load projects');
        this.cdr.detectChanges();
      }
    });
  }

  createProject() {
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    this.saving = true;
    this.projectService.create(value.teamId!, {
      name: value.name!,
      key: value.key!.trim().toUpperCase(),
      description: value.description || undefined
    }).subscribe({
      next: project => {
        this.projects = [project, ...this.projects];
        this.form.patchValue({ name: '', key: '', description: '' });
        this.saving = false;
        this.toast.success('Project created');
      },
      error: () => {
        this.saving = false;
        this.toast.error('Could not create project');
      }
    });
  }

  openTasks(project: Project) {
    this.router.navigate(['/tasks'], { queryParams: { projectId: project.id } });
  }
}
