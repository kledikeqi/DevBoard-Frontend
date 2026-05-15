import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { Router } from '@angular/router';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { AuthService } from '../../core/services/auth.service';
import { forkJoin, catchError, of } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatDividerModule
  ],
  template: `
    <div class="dashboard-layout">
      <!-- Header -->
      <header class="dashboard-header">
        <div>
          <h1 class="greeting">Welcome back, {{ auth.currentUser()?.firstName || 'User' }}</h1>
          <p class="subtitle">Here's what's happening with your projects today.</p>
        </div>
        <button mat-raised-button color="primary" (click)="router.navigate(['/projects/new'])">
          <mat-icon>add</mat-icon>
          New Project
        </button>
      </header>

      <!-- Stats Cards -->
      <section class="stats-grid">
        <mat-card class="stat-card">
          <mat-card-content>
            <div class="stat-icon projects"><mat-icon>folder</mat-icon></div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.projects }}</span>
              <span class="stat-label">Projects</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <div class="stat-icon tasks"><mat-icon>task_alt</mat-icon></div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.tasks }}</span>
              <span class="stat-label">Total Tasks</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <div class="stat-icon progress"><mat-icon>hourglass_top</mat-icon></div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.inProgress }}</span>
              <span class="stat-label">In Progress</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <div class="stat-icon done"><mat-icon>check_circle</mat-icon></div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.completed }}</span>
              <span class="stat-label">Completed</span>
            </div>
          </mat-card-content>
        </mat-card>
      </section>

      <!-- Main Content Grid -->
      <section class="content-grid">
        <!-- Recent Tasks -->
        <mat-card class="content-card">
          <mat-card-header>
            <mat-card-title>Recent Tasks</mat-card-title>
            <mat-card-subtitle>Updated in the last 7 days</mat-card-subtitle>
          </mat-card-header>
          <mat-divider></mat-divider>
          <mat-card-content>
            <div *ngIf="loading" class="loading-state">
              <mat-spinner diameter="32"></mat-spinner>
              <span>Loading tasks...</span>
            </div>
            <div *ngIf="!loading && recentTasks.length === 0" class="empty-state">
              <mat-icon>inbox</mat-icon>
              <p>No tasks yet. Create a project to get started.</p>
            </div>
            <mat-list *ngIf="!loading && recentTasks.length > 0">
              <mat-list-item *ngFor="let task of recentTasks" class="task-item">
                <div class="task-left">
                  <span class="task-title">{{ task.title }}</span>
                  <span class="task-project">in {{ task.projectName || 'Unknown Project' }}</span>
                </div>
                <div class="task-right">
                  <mat-chip class="status-chip status-{{ task.status.toLowerCase() }}">
                    {{ task.status | titlecase }}
                  </mat-chip>
                  <span class="task-date">{{ task.updatedAt | date:'shortDate' }}</span>
                </div>
              </mat-list-item>
            </mat-list>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button color="primary" (click)="router.navigate(['/tasks'])">View All Tasks</button>
          </mat-card-actions>
        </mat-card>

        <!-- Quick Actions -->
        <mat-card class="content-card">
          <mat-card-header>
            <mat-card-title>Quick Actions</mat-card-title>
          </mat-card-header>
          <mat-divider></mat-divider>
          <mat-card-content>
            <div class="actions-grid">
              <button mat-stroked-button class="action-btn" (click)="router.navigate(['/projects/new'])">
                <mat-icon>create_new_folder</mat-icon>
                Create Project
              </button>
              <button mat-stroked-button class="action-btn" (click)="router.navigate(['/tasks/new'])">
                <mat-icon>add_task</mat-icon>
                Add Task
              </button>
              <button mat-stroked-button class="action-btn" (click)="router.navigate(['/teams'])">
                <mat-icon>groups</mat-icon>
                Manage Teams
              </button>
              <button mat-stroked-button class="action-btn" (click)="router.navigate(['/settings'])">
                <mat-icon>settings</mat-icon>
                Settings
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </section>
    </div>
  `,
  styles: [`
    .dashboard-layout { padding: 24px; max-width: 1400px; margin: 0 auto; }
    .dashboard-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
    .greeting { margin: 0; font-size: 28px; font-weight: 600; color: #1a1a2e; }
    .subtitle { margin: 4px 0 0; color: #666; font-size: 14px; }
    
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 32px; }
    .stat-card { border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
    .stat-card mat-card-content { display: flex; align-items: center; gap: 16px; padding: 20px; }
    .stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
    .stat-icon mat-icon { font-size: 24px; width: 24px; height: 24px; color: white; }
    .stat-icon.projects { background: linear-gradient(135deg, #667eea, #764ba2); }
    .stat-icon.tasks { background: linear-gradient(135deg, #f093fb, #f5576c); }
    .stat-icon.progress { background: linear-gradient(135deg, #4facfe, #00f2fe); }
    .stat-icon.done { background: linear-gradient(135deg, #43e97b, #38f9d7); }
    .stat-info { display: flex; flex-direction: column; }
    .stat-value { font-size: 24px; font-weight: 700; color: #1a1a2e; }
    .stat-label { font-size: 13px; color: #888; margin-top: 2px; }
    
    .content-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 24px; }
    @media (max-width: 900px) { .content-grid { grid-template-columns: 1fr; } }
    .content-card { border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
    .content-card mat-card-header { padding: 20px 24px 12px; }
    .content-card mat-card-title { font-size: 18px; font-weight: 600; }
    .content-card mat-card-subtitle { font-size: 13px; color: #888; margin-top: 4px; }
    .content-card mat-card-content { padding: 0 24px 16px; }
    .content-card mat-card-actions { padding: 8px 16px 16px; }
    
    .loading-state, .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 40px 0; color: #888; }
    .empty-state mat-icon { font-size: 48px; width: 48px; height: 48px; margin-bottom: 12px; color: #ccc; }
    
    .task-item { padding: 12px 0 !important; }
    .task-left { display: flex; flex-direction: column; }
    .task-title { font-weight: 500; color: #1a1a2e; }
    .task-project { font-size: 12px; color: #888; margin-top: 2px; }
    .task-right { display: flex; align-items: center; gap: 12px; }
    .status-chip { font-size: 11px; height: 24px; }
    .status-backlog { background: #e0e0e0; color: #555; }
    .status-todo { background: #fff3e0; color: #e65100; }
    .status-in_progress { background: #e3f2fd; color: #0d47a1; }
    .status-review { background: #f3e5f5; color: #4a148c; }
    .status-done { background: #e8f5e9; color: #1b5e20; }
    .task-date { font-size: 12px; color: #888; }
    
    .actions-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 8px; }
    .action-btn { justify-content: flex-start; padding: 16px; height: auto; text-transform: none; }
    .action-btn mat-icon { margin-right: 12px; }
  `]
})
export class DashboardComponent implements OnInit {
  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);
  public auth = inject(AuthService);
  public router = inject(Router);

  loading = true;
  stats = { projects: 0, tasks: 0, inProgress: 0, completed: 0 };
  recentTasks: any[] = [];

  ngOnInit() {
    this.loadData();
  }

  private loadData() {
    this.loading = true;
    forkJoin({
      projects: this.projectService.getAll().pipe(catchError(() => of([]))),
      tasks: this.taskService.getAll().pipe(catchError(() => of([])))
    }).subscribe({
      next: ({ projects, tasks }) => {
        this.stats.projects = projects.length;
        this.stats.tasks = tasks.length;
        this.stats.inProgress = tasks.filter((t: any) => t.status === 'IN_PROGRESS').length;
        this.stats.completed = tasks.filter((t: any) => t.status === 'DONE').length;
        
        this.recentTasks = tasks
          .sort((a: any, b: any) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
          .slice(0, 5)
          .map((t: any) => ({ ...t, projectName: t.project?.name || 'Untitled' }));
        
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.stats = { projects: 0, tasks: 0, inProgress: 0, completed: 0 };
        this.recentTasks = [];
      }
    });
  }
}