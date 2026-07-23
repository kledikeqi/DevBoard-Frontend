import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { ProjectService } from '../../../core/services/project.service';
import { TaskService } from '../../../core/services/task.service';
import { Project } from '../../../core/models/project.model';
import { Task } from '../../../core/models/task.model';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    PageHeaderComponent,
    StatCardComponent,
    EmptyStateComponent,
  ],
  template: `
    <div class="detail-container animate-in">
      <app-page-header
        [eyebrow]="project?.key || ''"
        [title]="project?.name || 'Loading...'"
        [subtitle]="project?.description || ''">
        <button mat-stroked-button (click)="goBack()">
          <mat-icon>arrow_back</mat-icon>
          Back
        </button>
        <button mat-raised-button color="primary" (click)="createTask()">
          <mat-icon>add</mat-icon>
          New Task
        </button>
      </app-page-header>

      <!-- Stats -->
      <section class="stats-row">
        <app-stat-card
          icon="task_alt"
          [value]="tasks.length"
          label="Total Tasks"
          gradient="linear-gradient(135deg, #6366f1, #8b5cf6)">
        </app-stat-card>
        <app-stat-card
          icon="pending"
          [value]="inProgressCount"
          label="In Progress"
          gradient="linear-gradient(135deg, #f59e0b, #f97316)">
        </app-stat-card>
        <app-stat-card
          icon="check_circle"
          [value]="completedCount"
          label="Completed"
          gradient="linear-gradient(135deg, #10b981, #06b6d4)">
        </app-stat-card>
        <app-stat-card
          icon="percent"
          [value]="completionPercent + '%'"
          label="Completion"
          gradient="linear-gradient(135deg, #ec4899, #f43f5e)">
        </app-stat-card>
      </section>

      <!-- Loading -->
      <div *ngIf="loading" class="loading-state">
        <mat-spinner diameter="36"></mat-spinner>
        <span>Loading tasks...</span>
      </div>

      <!-- Empty -->
      <app-empty-state
        *ngIf="!loading && tasks.length === 0"
        icon="inbox"
        title="No tasks yet"
        description="Create your first task to get started.">
        <button mat-raised-button color="primary" (click)="createTask()">
          <mat-icon>add</mat-icon> Add Task
        </button>
      </app-empty-state>

      <!-- Task List -->
      <div class="task-list" *ngIf="!loading && tasks.length > 0">
        <div class="task-row" *ngFor="let task of tasks">
          <div class="task-left">
            <div class="task-status-dot status-{{ task.status.toLowerCase() }}"></div>
            <div class="task-info">
              <span class="task-title">{{ task.title }}</span>
              <span class="task-project">{{ task.projectName || project?.name }}</span>
            </div>
          </div>
          <div class="task-middle">
            <span class="status-badge status-{{ task.status.toLowerCase() }}">{{ formatStatus(task.status) }}</span>
            <span class="priority-badge priority-{{ task.priority.toLowerCase() }}">{{ task.priority }}</span>
          </div>
          <div class="task-right">
            <span class="task-due" *ngIf="task.dueDate">{{ task.dueDate | date:'MMM d' }}</span>
            <span class="task-due" *ngIf="!task.dueDate">—</span>
            <button mat-icon-button (click)="deleteTask(task)">
              <mat-icon>delete_outline</mat-icon>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .detail-container { padding: 32px; max-width: 1200px; margin: 0 auto; }

    .stats-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }

    .task-list {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      overflow: hidden;
    }
    :host-context(.dark-theme) .task-list {
      background: #1e1e2e;
      border-color: #313244;
    }

    .task-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px;
      border-bottom: 1px solid #f1f5f9;
      transition: background 0.15s;
    }
    :host-context(.dark-theme) .task-row { border-bottom-color: #313244; }
    .task-row:hover { background: #f8fafc; }
    :host-context(.dark-theme) .task-row:hover { background: #181825; }
    .task-row:last-child { border-bottom: none; }

    .task-left { display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; }
    .task-status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .task-status-dot.status-todo { background: #f59e0b; }
    .task-status-dot.status-in_progress { background: #3b82f6; }
    .task-status-dot.status-review { background: #8b5cf6; }
    .task-status-dot.status-done { background: #10b981; }
    .task-status-dot.status-backlog { background: #94a3b8; }

    .task-info { display: flex; flex-direction: column; min-width: 0; }
    .task-title { font-size: 14px; font-weight: 500; color: #0f172a; }
    :host-context(.dark-theme) .task-title { color: #e2e8f0; }
    .task-project { font-size: 11px; color: #94a3b8; }

    .task-middle { display: flex; gap: 8px; margin: 0 16px; }

    .task-right { display: flex; align-items: center; gap: 8px; }
    .task-due { font-size: 12px; color: #64748b; }

    .status-badge, .priority-badge {
      font-size: 10px;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 6px;
      white-space: nowrap;
    }
    .status-backlog { background: #f1f5f9; color: #64748b; }
    .status-todo { background: #fef3c7; color: #92400e; }
    .status-in_progress { background: #dbeafe; color: #1e40af; }
    .status-review { background: #ede9fe; color: #5b21b6; }
    .status-done { background: #d1fae5; color: #065f46; }
    .priority-low { background: #d1fae5; color: #065f46; }
    .priority-medium { background: #dbeafe; color: #1e40af; }
    .priority-high { background: #fef3c7; color: #92400e; }
    .priority-critical { background: #fee2e2; color: #991b1b; }

    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 48px;
      color: #64748b;
    }
  `],
})
export class ProjectDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);
  private toast = inject(ToastService);
  private dialog = inject(MatDialog);

  project: Project | null = null;
  tasks: Task[] = [];
  loading = true;

  get inProgressCount(): number {
    return this.tasks.filter((t) => t.status === 'IN_PROGRESS').length;
  }
  get completedCount(): number {
    return this.tasks.filter((t) => t.status === 'DONE').length;
  }
  get completionPercent(): number {
    return this.tasks.length > 0 ? Math.round((this.completedCount / this.tasks.length) * 100) : 0;
  }

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const projectId = params.get('id');
      if (projectId) this.loadProjectData(projectId);
    });
  }

  formatStatus(status: string): string {
    return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  }

  private loadProjectData(projectId: string) {
    this.loading = true;
    this.projectService.getById(projectId).subscribe({
      next: (project) => {
        this.project = project;
        this.taskService.getAll({ projectId }).subscribe({
          next: (tasks) => { this.tasks = tasks; this.loading = false; },
          error: () => { this.tasks = []; this.loading = false; this.toast.error('Failed to load tasks'); },
        });
      },
      error: (err) => {
        this.loading = false;
        this.toast.error(err.error?.message || 'Project not found');
        this.router.navigate(['/projects']);
      },
    });
  }

  goBack() { this.router.navigate(['/projects']); }
  createTask() { this.router.navigate(['/tasks'], { queryParams: { projectId: this.project?.id } }); }

  deleteTask(task: Task) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Task',
        message: `Delete "${task.title}"? This cannot be undone.`,
        confirmText: 'Delete',
        confirmColor: 'warn',
        icon: 'delete',
        variant: 'danger',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.taskService.delete(task.id).subscribe({
          next: () => {
            this.tasks = this.tasks.filter((t) => t.id !== task.id);
            this.toast.success('Task deleted');
          },
          error: () => this.toast.error('Failed to delete task'),
        });
      }
    });
  }
}
