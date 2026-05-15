import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectService } from '../../../core/services/project.service';
import { TaskService } from '../../../core/services/task.service';
import { ToastService } from '../../../core/services/toast.service';
import { Project } from '../../../core/models/project.model';
import { Task } from '../../../core/models/task.model';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatTooltipModule
  ],
  template: `
    <div class="project-detail-container">
      <!-- Header -->
      <header class="project-header">
        <button mat-icon-button (click)="goBack()" matTooltip="Back to projects">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <div class="header-info">
          <h1 class="project-name">{{ project?.name || 'Loading...' }}</h1>
          <span class="project-key">{{ project?.key }}</span>
          <p class="project-desc">{{ project?.description || 'No description provided.' }}</p>
        </div>
        <div class="header-actions">
          <button mat-stroked-button (click)="editProject()">
            <mat-icon>edit</mat-icon> Edit
          </button>
          <button mat-raised-button color="primary" (click)="createTask()">
            <mat-icon>add</mat-icon> New Task
          </button>
        </div>
      </header>

      <!-- Stats -->
      <section class="stats-row">
        <mat-card class="stat-chip">
          <span class="stat-value">{{ tasks.length }}</span>
          <span class="stat-label">Total Tasks</span>
        </mat-card>
        <mat-card class="stat-chip progress">
          <span class="stat-value">{{ inProgressCount }}</span>
          <span class="stat-label">In Progress</span>
        </mat-card>
        <mat-card class="stat-chip done">
          <span class="stat-value">{{ completedCount }}</span>
          <span class="stat-label">Completed</span>
        </mat-card>
      </section>

      <!-- Task Table -->
      <mat-card class="tasks-card">
        <mat-card-header>
          <mat-card-title>Tasks</mat-card-title>
        </mat-card-header>
        <mat-divider></mat-divider>
        
        <div class="table-wrapper">
          <!-- Loading State -->
          <div *ngIf="loading" class="loading-state">
            <mat-spinner diameter="40"></mat-spinner>
            <span>Loading tasks...</span>
          </div>

          <!-- Empty State -->
          <div *ngIf="!loading && tasks.length === 0" class="empty-state">
            <mat-icon>inbox</mat-icon>
            <h3>No tasks yet</h3>
            <p>Create your first task to get started.</p>
            <button mat-raised-button color="primary" (click)="createTask()">
              <mat-icon>add</mat-icon> Add Task
            </button>
          </div>

          <!-- Task Table -->
          <table mat-table [dataSource]="tasks" *ngIf="!loading && tasks.length > 0">
            <!-- Title Column -->
            <ng-container matColumnDef="title">
              <th mat-header-cell *matHeaderCellDef> Title </th>
              <td mat-cell *matCellDef="let task">
                <span class="task-title">{{ task.title }}</span>
                <span class="task-id">{{ task.id | slice:0:8 }}</span>
              </td>
            </ng-container>

            <!-- Status Column -->
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef> Status </th>
              <td mat-cell *matCellDef="let task">
                <mat-chip class="status-chip status-{{ task.status.toLowerCase() }}">
                  {{ task.status | titlecase }}
                </mat-chip>
              </td>
            </ng-container>

            <!-- Priority Column -->
            <ng-container matColumnDef="priority">
              <th mat-header-cell *matHeaderCellDef> Priority </th>
              <td mat-cell *matCellDef="let task">
                <mat-chip class="priority-chip priority-{{ task.priority.toLowerCase() }}">
                  {{ task.priority | titlecase }}
                </mat-chip>
              </td>
            </ng-container>

            <!-- Assignee Column -->
            <ng-container matColumnDef="assignee">
              <th mat-header-cell *matHeaderCellDef> Assignee </th>
              <td mat-cell *matCellDef="let task">
                {{ task.assignedToId ? 'User #' + (task.assignedToId | slice:0:4) : 'Unassigned' }}
              </td>
            </ng-container>

            <!-- Due Date Column -->
            <ng-container matColumnDef="dueDate">
              <th mat-header-cell *matHeaderCellDef> Due Date </th>
              <td mat-cell *matCellDef="let task">
                {{ task.dueDate ? (task.dueDate | date:'shortDate') : '—' }}
              </td>
            </ng-container>

            <!-- Actions Column -->
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef class="actions-header"> Actions </th>
              <td mat-cell *matCellDef="let task" class="actions-cell">
                <button mat-icon-button color="primary" (click)="viewTask(task.id)" matTooltip="View details">
                  <mat-icon>visibility</mat-icon>
                </button>
                <button mat-icon-button (click)="deleteTask(task.id)" matTooltip="Delete task">
                  <mat-icon>delete_outline</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .project-detail-container { max-width: 1200px; margin: 0 auto; padding: 24px; }
    .project-header { display: flex; align-items: flex-start; gap: 16px; margin-bottom: 24px; }
    .header-info { flex: 1; }
    .project-name { margin: 0 0 4px; font-size: 28px; font-weight: 600; color: #1a1a2e; }
    .project-key { display: inline-block; background: #e3f2fd; color: #0d47a1; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 600; margin-bottom: 8px; }
    .project-desc { margin: 0; color: #666; font-size: 14px; }
    .header-actions { display: flex; gap: 8px; }
    
    .stats-row { display: flex; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; }
    .stat-chip { padding: 16px 24px; border-radius: 12px; display: flex; flex-direction: column; align-items: center; min-width: 120px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
    .stat-value { font-size: 24px; font-weight: 700; color: #1a1a2e; }
    .stat-label { font-size: 12px; color: #888; margin-top: 4px; }
    .stat-chip.progress .stat-value { color: #1976d2; }
    .stat-chip.done .stat-value { color: #2e7d32; }
    
    .tasks-card { border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
    .table-wrapper { padding: 0 16px 16px; }
    .loading-state, .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 48px 0; color: #888; }
    .empty-state mat-icon { font-size: 48px; width: 48px; height: 48px; margin-bottom: 16px; color: #ccc; }
    .empty-state h3 { margin: 8px 0 4px; color: #333; }
    .empty-state p { margin: 0 0 16px; }
    
    .task-title { font-weight: 500; color: #1a1a2e; }
    .task-id { display: block; font-size: 11px; color: #999; font-family: monospace; }
    .status-chip, .priority-chip { font-size: 11px; height: 24px; }
    .status-backlog { background: #e0e0e0; color: #555; }
    .status-todo { background: #fff3e0; color: #e65100; }
    .status-in_progress { background: #e3f2fd; color: #0d47a1; }
    .status-review { background: #f3e5f5; color: #4a148c; }
    .status-done { background: #e8f5e9; color: #1b5e20; }
    .priority-low { background: #e8f5e9; color: #2e7d32; }
    .priority-medium { background: #fff8e1; color: #f57f17; }
    .priority-high { background: #fbe9e7; color: #d84315; }
    .priority-critical { background: #ffebee; color: #c62828; }
    
    .actions-header { text-align: right; }
    .actions-cell { text-align: right; }
    button { position: relative; }
    mat-spinner { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); }
  `]
})
export class ProjectDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);
  private toast = inject(ToastService);

  project: Project | null = null;
  tasks: Task[] = [];
  loading = true;
  displayedColumns: string[] = ['title', 'status', 'priority', 'assignee', 'dueDate', 'actions'];

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const projectId = params.get('id');
      if (projectId) {
        this.loadProjectData(projectId);
      }
    });
  }

  private loadProjectData(projectId: string) {
    this.loading = true;
    
    // Load project details
    this.projectService.getById(projectId).subscribe({
      next: (project) => {
        this.project = project;
        // Load tasks for this project
        this.taskService.getAll({ projectId }).subscribe({
          next: (tasks) => {
            this.tasks = tasks;
            this.loading = false;
          },
          error: () => {
            this.tasks = [];
            this.loading = false;
            this.toast.error('Failed to load tasks');
          }
        });
      },
      error: (err) => {
        this.loading = false;
        this.toast.error(err.error?.message || 'Project not found');
        this.router.navigate(['/projects']);
      }
    });
  }

  get inProgressCount(): number {
    return this.tasks.filter(t => t.status === 'IN_PROGRESS').length;
  }

  get completedCount(): number {
    return this.tasks.filter(t => t.status === 'DONE').length;
  }

  goBack() {
    this.router.navigate(['/projects']);
  }

  createTask() {
    // Navigate to task creation with projectId pre-filled
    this.router.navigate(['/tasks/new'], { queryParams: { projectId: this.project?.id } });
  }

  editProject() {
    this.router.navigate(['/projects', this.project?.id, 'edit']);
  }

  viewTask(taskId: string) {
    this.router.navigate(['/tasks', taskId]);
  }

  deleteTask(taskId: string) {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.delete(taskId).subscribe({
        next: () => {
          this.tasks = this.tasks.filter(t => t.id !== taskId);
          this.toast.success('Task deleted');
        },
        error: () => this.toast.error('Failed to delete task')
      });
    }
  }
}