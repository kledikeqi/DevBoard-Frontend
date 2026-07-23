import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { Store } from '@ngrx/store';
import { forkJoin, catchError, of } from 'rxjs';
import { AppState } from '../../store/app.state';
import { selectUser } from '../../store/auth/auth.reducer';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { Task } from '../../core/models/task.model';
import { TimeAgoPipe } from '../../shared/utils/date-format';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatDividerModule,
    PageHeaderComponent,
    StatCardComponent,
    EmptyStateComponent,
    TimeAgoPipe,
  ],
  template: `
    <div class="dashboard animate-in">
      <app-page-header
        eyebrow="Overview"
        [title]="'Welcome back, ' + ((user$ | async)?.firstName || 'User')"
        subtitle="Here's what's happening with your projects today.">
        <button mat-raised-button color="primary" (click)="router.navigate(['/projects'])">
          <mat-icon>add</mat-icon>
          New Project
        </button>
      </app-page-header>

      <!-- Stats -->
      <section class="stats-row">
        <app-stat-card
          icon="folder"
          [value]="stats.projects"
          label="Projects"
          gradient="linear-gradient(135deg, #6366f1, #8b5cf6)"
          animationDelay="0ms">
        </app-stat-card>
        <app-stat-card
          icon="task_alt"
          [value]="stats.tasks"
          label="Total Tasks"
          gradient="linear-gradient(135deg, #f43f5e, #ec4899)"
          animationDelay="50ms">
        </app-stat-card>
        <app-stat-card
          icon="pending"
          [value]="stats.inProgress"
          label="In Progress"
          gradient="linear-gradient(135deg, #f59e0b, #f97316)"
          animationDelay="100ms">
        </app-stat-card>
        <app-stat-card
          icon="check_circle"
          [value]="stats.completed"
          label="Completed"
          gradient="linear-gradient(135deg, #10b981, #06b6d4)"
          animationDelay="150ms">
        </app-stat-card>
      </section>

      <div class="content-grid">
        <!-- Task Distribution -->
        <div class="content-card animate-in" style="animation-delay: 200ms">
          <div class="card-header">
            <h2>Task Distribution</h2>
            <span class="badge">{{ stats.tasks }} total</span>
          </div>
          <div class="distribution" *ngIf="stats.tasks > 0">
            <div class="dist-row" *ngFor="let dist of distribution">
              <div class="dist-label">
                <span class="dist-name">{{ dist.label }}</span>
                <span class="dist-count">{{ dist.count }}</span>
              </div>
              <mat-progress-bar mode="determinate" [value]="dist.percent" [color]="'primary'"></mat-progress-bar>
            </div>
          </div>
          <app-empty-state *ngIf="stats.tasks === 0 && !loading" icon="bar_chart" title="No task data" description="Create some tasks to see distribution.">
          </app-empty-state>
        </div>

        <!-- Recent Activity -->
        <div class="content-card animate-in" style="animation-delay: 250ms">
          <div class="card-header">
            <h2>Recent Activity</h2>
          </div>
          <div class="activity-list" *ngIf="recentTasks.length > 0">
            <div class="activity-item" *ngFor="let task of recentTasks">
              <div class="activity-dot status-{{ task.status.toLowerCase() }}"></div>
              <div class="activity-content">
                <span class="activity-title">{{ task.title }}</span>
                <span class="activity-meta">{{ task.projectName }} &middot; {{ task.updatedAt | timeAgo }}</span>
              </div>
              <span class="activity-status status-badge status-{{ task.status.toLowerCase() }}">{{ formatStatus(task.status) }}</span>
            </div>
          </div>
          <app-empty-state *ngIf="recentTasks.length === 0 && !loading" icon="history" title="No recent activity" description="Your recent tasks will appear here.">
          </app-empty-state>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions animate-in" style="animation-delay: 300ms">
        <h2>Quick Actions</h2>
        <div class="actions-grid">
          <button class="action-card" (click)="router.navigate(['/projects'])">
            <div class="action-icon" style="background: linear-gradient(135deg, #6366f1, #8b5cf6)">
              <mat-icon>create_new_folder</mat-icon>
            </div>
            <span>Create Project</span>
          </button>
          <button class="action-card" (click)="router.navigate(['/tasks'])">
            <div class="action-icon" style="background: linear-gradient(135deg, #f43f5e, #ec4899)">
              <mat-icon>add_task</mat-icon>
            </div>
            <span>Add Task</span>
          </button>
          <button class="action-card" (click)="router.navigate(['/teams'])">
            <div class="action-icon" style="background: linear-gradient(135deg, #10b981, #06b6d4)">
              <mat-icon>groups</mat-icon>
            </div>
            <span>Manage Teams</span>
          </button>
          <button class="action-card" (click)="router.navigate(['/projects'])">
            <div class="action-icon" style="background: linear-gradient(135deg, #f59e0b, #f97316)">
              <mat-icon>dashboard</mat-icon>
            </div>
            <span>View Projects</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { padding: 32px; max-width: 1400px; margin: 0 auto; }

    .stats-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }

    .content-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 32px;
    }
    @media (max-width: 900px) { .content-grid { grid-template-columns: 1fr; } }

    .content-card {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      padding: 24px;
    }
    :host-context(.dark-theme) .content-card {
      background: #1e1e2e;
      border-color: #313244;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    .card-header h2 { margin: 0; font-size: 16px; font-weight: 700; color: #0f172a; }
    :host-context(.dark-theme) .card-header h2 { color: #e2e8f0; }
    .badge {
      font-size: 11px;
      font-weight: 600;
      background: #f1f5f9;
      color: #64748b;
      padding: 4px 10px;
      border-radius: 20px;
    }

    .distribution { display: flex; flex-direction: column; gap: 16px; }
    .dist-row { display: flex; flex-direction: column; gap: 6px; }
    .dist-label { display: flex; justify-content: space-between; }
    .dist-name { font-size: 13px; font-weight: 500; color: #475569; }
    :host-context(.dark-theme) .dist-name { color: #94a3b8; }
    .dist-count { font-size: 13px; font-weight: 600; color: #0f172a; }
    :host-context(.dark-theme) .dist-count { color: #e2e8f0; }

    .activity-list { display: flex; flex-direction: column; gap: 2px; }
    .activity-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      border-radius: 10px;
      transition: background 0.15s;
    }
    .activity-item:hover { background: #f8fafc; }
    :host-context(.dark-theme) .activity-item:hover { background: #181825; }

    .activity-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .activity-dot.status-todo { background: #f59e0b; }
    .activity-dot.status-in_progress { background: #3b82f6; }
    .activity-dot.status-review { background: #8b5cf6; }
    .activity-dot.status-done { background: #10b981; }
    .activity-dot.status-backlog { background: #94a3b8; }

    .activity-content { flex: 1; min-width: 0; }
    .activity-title { display: block; font-size: 13px; font-weight: 500; color: #1e293b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host-context(.dark-theme) .activity-title { color: #e2e8f0; }
    .activity-meta { font-size: 11px; color: #94a3b8; }

    .status-badge {
      font-size: 10px;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 6px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .status-badge.status-backlog { background: #f1f5f9; color: #64748b; }
    .status-badge.status-todo { background: #fef3c7; color: #92400e; }
    .status-badge.status-in_progress { background: #dbeafe; color: #1e40af; }
    .status-badge.status-review { background: #ede9fe; color: #5b21b6; }
    .status-badge.status-done { background: #d1fae5; color: #065f46; }

    .quick-actions h2 { margin: 0 0 16px; font-size: 16px; font-weight: 700; color: #0f172a; }
    :host-context(.dark-theme) .quick-actions h2 { color: #e2e8f0; }
    .actions-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; }

    .action-card {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 16px;
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.2s;
    }
    :host-context(.dark-theme) .action-card {
      background: #1e1e2e;
      border-color: #313244;
    }
    .action-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.08);
    }
    .action-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .action-icon mat-icon { color: white; font-size: 20px; }
    .action-card span { font-size: 13px; font-weight: 600; color: #1e293b; }
    :host-context(.dark-theme) .action-card span { color: #e2e8f0; }
  `],
})
export class DashboardComponent implements OnInit {
  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);
  private store = inject(Store<AppState>);
  public router = inject(Router);

  user$ = this.store.select(selectUser);
  loading = true;
  stats = { projects: 0, tasks: 0, inProgress: 0, completed: 0 };
  recentTasks: (Task & { projectName: string })[] = [];
  distribution: { label: string; count: number; percent: number }[] = [];

  ngOnInit() {
    this.loadData();
  }

  formatStatus(status: string): string {
    return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  }

  private loadData() {
    this.loading = true;
    forkJoin({
      projects: this.projectService.getAll().pipe(catchError(() => of([]))),
      tasks: this.taskService.getAll().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ projects, tasks }) => {
        const taskList = tasks as Task[];
        this.stats.projects = projects.length;
        this.stats.tasks = taskList.length;
        this.stats.inProgress = taskList.filter((t) => t.status === 'IN_PROGRESS').length;
        this.stats.completed = taskList.filter((t) => t.status === 'DONE').length;

        const total = taskList.length || 1;
        this.distribution = [
          { label: 'Backlog', count: taskList.filter((t) => t.status === 'BACKLOG').length, percent: (taskList.filter((t) => t.status === 'BACKLOG').length / total) * 100 },
          { label: 'To Do', count: taskList.filter((t) => t.status === 'TODO').length, percent: (taskList.filter((t) => t.status === 'TODO').length / total) * 100 },
          { label: 'In Progress', count: this.stats.inProgress, percent: (this.stats.inProgress / total) * 100 },
          { label: 'Review', count: taskList.filter((t) => t.status === 'REVIEW').length, percent: (taskList.filter((t) => t.status === 'REVIEW').length / total) * 100 },
          { label: 'Done', count: this.stats.completed, percent: (this.stats.completed / total) * 100 },
        ];

        this.recentTasks = taskList
          .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
          .slice(0, 6)
          .map((t) => ({ ...t, projectName: t.projectName || 'Project' }));

        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }
}
