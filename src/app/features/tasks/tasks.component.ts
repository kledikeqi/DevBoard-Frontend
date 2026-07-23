import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { Store } from '@ngrx/store';
import { AppState } from '../../store/app.state';
import { TasksActions } from '../../store/tasks/tasks.actions';
import { selectTasks, selectTasksLoading } from '../../store/tasks/tasks.reducer';
import { ProjectsActions } from '../../store/projects/projects.actions';
import { selectProjects } from '../../store/projects/projects.reducer';
import { Comment } from '../../core/models/comment.model';
import { Project } from '../../core/models/project.model';
import { Priority, Task, TaskStatus } from '../../core/models/task.model';
import { CommentService } from '../../core/services/comment.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { TimeAgoPipe } from '../../shared/utils/date-format';

type BoardColumn = { status: TaskStatus; title: string; hint: string; color: string };

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [
    CommonModule,
    DragDropModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    PageHeaderComponent,
    TimeAgoPipe,
  ],
  template: `
    <div class="board-shell animate-in">
      <app-page-header
        eyebrow="Delivery"
        title="Task Board"
        subtitle="Drag tasks across the workflow and keep comments close to the work.">
        <mat-form-field appearance="outline" class="project-filter">
          <mat-label>Filter Project</mat-label>
          <mat-select [(ngModel)]="selectedProjectId" (selectionChange)="onFilterChange()">
            <mat-option value="">All projects</mat-option>
            <mat-option *ngFor="let project of projects" [value]="project.id">{{ project.name }}</mat-option>
          </mat-select>
        </mat-form-field>
      </app-page-header>

      <div class="workspace">
        <!-- Create Panel -->
        <aside class="create-panel">
          <div class="panel-header">
            <mat-icon>add_task</mat-icon>
            <h2>New Task</h2>
          </div>
          <form [formGroup]="taskForm" (ngSubmit)="createTask()">
            <mat-form-field appearance="outline">
              <mat-label>Project</mat-label>
              <mat-select formControlName="projectId">
                <mat-option *ngFor="let project of projects" [value]="project.id">{{ project.name }}</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Title</mat-label>
              <input matInput formControlName="title" placeholder="What needs to be done?">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Description</mat-label>
              <textarea matInput formControlName="description" rows="3" placeholder="Add details..."></textarea>
            </mat-form-field>
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Status</mat-label>
                <mat-select formControlName="status">
                  <mat-option *ngFor="let column of columns" [value]="column.status">{{ column.title }}</mat-option>
                </mat-select>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Priority</mat-label>
                <mat-select formControlName="priority">
                  <mat-option *ngFor="let p of priorities" [value]="p">{{ formatPriority(p) }}</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
            <button mat-raised-button color="primary" [disabled]="taskForm.invalid || savingTask">
              <mat-spinner *ngIf="savingTask" diameter="18"></mat-spinner>
              <mat-icon *ngIf="!savingTask">add_task</mat-icon>
              <span>{{ savingTask ? 'Adding...' : 'Add task' }}</span>
            </button>
          </form>
        </aside>

        <!-- Board -->
        <section class="board" *ngIf="!(loading$ | async); else loadingState">
          <div
            class="column"
            *ngFor="let column of columns"
            [style.--col-color]="column.color"
            cdkDropList
            [id]="column.status"
            [cdkDropListData]="tasksByStatus(column.status)"
            [cdkDropListConnectedTo]="columnIds"
            (cdkDropListDropped)="drop($event, column.status)">

            <header class="column-header">
              <div class="column-title-row">
                <div class="column-dot"></div>
                <h2>{{ column.title }}</h2>
              </div>
              <span class="column-count">{{ tasksByStatus(column.status).length }}</span>
            </header>

            <article
              class="task-card"
              *ngFor="let task of tasksByStatus(column.status)"
              cdkDrag
              (click)="selectTask(task)"
              [class.selected]="selectedTask?.id === task.id">
              <div class="task-top">
                <h3>{{ task.title }}</h3>
                <span class="priority-badge priority-{{ task.priority.toLowerCase() }}">
                  {{ formatPriority(task.priority) }}
                </span>
              </div>
              <p class="task-desc">{{ task.description || 'No description' }}</p>
              <div class="task-footer">
                <span class="task-project-tag">{{ projectName(task.projectId) }}</span>
                <span *ngIf="task.dueDate" class="task-due" [class.overdue]="isOverdue(task.dueDate)">
                  <mat-icon>schedule</mat-icon>
                  {{ task.dueDate | date:'MMM d' }}
                </span>
              </div>
            </article>

            <div class="empty-column" *ngIf="tasksByStatus(column.status).length === 0">
              <mat-icon>inbox</mat-icon>
              <span>No tasks</span>
            </div>
          </div>
        </section>

        <ng-template #loadingState>
          <section class="loading">
            <mat-spinner diameter="36"></mat-spinner>
            <span>Loading board...</span>
          </section>
        </ng-template>

        <!-- Detail Panel -->
        <aside class="detail-panel" *ngIf="selectedTask" @slideIn>
          <button mat-icon-button class="close-btn" (click)="selectedTask = null">
            <mat-icon>close</mat-icon>
          </button>
          <div class="detail-header">
            <span class="detail-status status-badge status-{{ selectedTask.status.toLowerCase() }}">
              {{ formatStatus(selectedTask.status) }}
            </span>
            <span class="detail-priority priority-badge priority-{{ selectedTask.priority.toLowerCase() }}">
              {{ formatPriority(selectedTask.priority) }}
            </span>
          </div>
          <h2>{{ selectedTask.title }}</h2>
          <p class="detail-desc">{{ selectedTask.description || 'No description yet.' }}</p>
          <div class="detail-meta">
            <div class="meta-item">
              <mat-icon>folder</mat-icon>
              <span>{{ projectName(selectedTask.projectId) }}</span>
            </div>
            <div class="meta-item" *ngIf="selectedTask.dueDate">
              <mat-icon>event</mat-icon>
              <span>Due {{ selectedTask.dueDate | date:'mediumDate' }}</span>
            </div>
          </div>

          <section class="comments-section">
            <h3>Comments <span class="comment-count" *ngIf="comments.length">({{ comments.length }})</span></h3>
            <div *ngIf="loadingComments" class="mini-loading">
              <mat-spinner diameter="20"></mat-spinner>
              Loading...
            </div>
            <div class="comment-list">
              <article *ngFor="let comment of comments" class="comment">
                <div class="comment-avatar">{{ comment.authorName.charAt(0) || '?' }}</div>
                <div class="comment-body">
                  <div class="comment-header">
                    <strong>{{ comment.authorName }}</strong>
                    <span>{{ comment.createdAt | timeAgo }}</span>
                  </div>
                  <p>{{ comment.content }}</p>
                </div>
              </article>
            </div>
            <form [formGroup]="commentForm" (ngSubmit)="addComment()" class="comment-form">
              <mat-form-field appearance="outline">
                <mat-label>Add a comment</mat-label>
                <textarea matInput formControlName="content" rows="2" placeholder="Write a comment..."></textarea>
              </mat-form-field>
              <button mat-flat-button color="primary" [disabled]="commentForm.invalid || savingComment">
                <mat-icon>send</mat-icon>
                Send
              </button>
            </form>
          </section>
        </aside>
      </div>
    </div>
  `,
  styles: [`
    .board-shell { padding: 32px; max-width: 1600px; margin: 0 auto; }
    .project-filter { width: 260px; }

    .workspace {
      display: grid;
      grid-template-columns: 280px minmax(0, 1fr) 360px;
      gap: 20px;
      align-items: start;
    }

    .create-panel, .detail-panel {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      padding: 20px;
    }
    :host-context(.dark-theme) .create-panel,
    :host-context(.dark-theme) .detail-panel {
      background: #1e1e2e;
      border-color: #313244;
    }

    .panel-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 20px;
    }
    .panel-header mat-icon { color: #6366f1; }
    .panel-header h2 { margin: 0; font-size: 16px; font-weight: 700; }

    form { display: flex; flex-direction: column; gap: 8px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    button[type="submit"] { height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }

    .board {
      display: grid;
      grid-template-columns: repeat(5, minmax(200px, 1fr));
      gap: 12px;
      overflow-x: auto;
      padding-bottom: 8px;
    }

    .column {
      min-height: 500px;
      background: #f8fafc;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      padding: 12px;
      display: flex;
      flex-direction: column;
    }
    :host-context(.dark-theme) .column {
      background: #181825;
      border-color: #313244;
    }

    .column-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      padding: 0 4px;
    }
    .column-title-row { display: flex; align-items: center; gap: 8px; }
    .column-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--col-color, #6366f1);
    }
    .column h2 { margin: 0; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; }
    :host-context(.dark-theme) .column h2 { color: #94a3b8; }
    .column-count {
      min-width: 24px;
      height: 24px;
      display: grid;
      place-items: center;
      border-radius: 8px;
      background: white;
      color: #64748b;
      font-size: 12px;
      font-weight: 700;
    }
    :host-context(.dark-theme) .column-count { background: #313244; color: #94a3b8; }

    .task-card {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      padding: 14px;
      margin-bottom: 8px;
      cursor: pointer;
      transition: all 0.15s;
    }
    :host-context(.dark-theme) .task-card {
      background: #1e1e2e;
      border-color: #313244;
    }
    .task-card:hover {
      box-shadow: 0 2px 8px rgba(0,0,0,0.06);
      transform: translateY(-1px);
    }
    .task-card.selected {
      border-color: #6366f1;
      box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.2);
    }

    .task-top { display: flex; justify-content: space-between; align-items: start; gap: 8px; }
    .task-card h3 { margin: 0; font-size: 13px; font-weight: 600; line-height: 1.4; color: #0f172a; }
    :host-context(.dark-theme) .task-card h3 { color: #e2e8f0; }
    .task-desc { margin: 8px 0 12px; font-size: 12px; color: #64748b; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

    .task-footer { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .task-project-tag {
      font-size: 10px;
      font-weight: 600;
      color: #6366f1;
      background: #ede9fe;
      padding: 2px 8px;
      border-radius: 6px;
    }
    .task-due {
      display: flex;
      align-items: center;
      gap: 3px;
      font-size: 11px;
      color: #64748b;
    }
    .task-due mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .task-due.overdue { color: #dc2626; }

    .priority-badge {
      font-size: 10px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 6px;
      white-space: nowrap;
    }
    .priority-low { background: #d1fae5; color: #065f46; }
    .priority-medium { background: #dbeafe; color: #1e40af; }
    .priority-high { background: #fef3c7; color: #92400e; }
    .priority-critical { background: #fee2e2; color: #991b1b; }

    .status-badge {
      font-size: 11px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 6px;
    }
    .status-backlog { background: #f1f5f9; color: #64748b; }
    .status-todo { background: #fef3c7; color: #92400e; }
    .status-in_progress { background: #dbeafe; color: #1e40af; }
    .status-review { background: #ede9fe; color: #5b21b6; }
    .status-done { background: #d1fae5; color: #065f46; }

    .empty-column {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 32px 0;
      color: #94a3b8;
      font-size: 12px;
    }
    .empty-column mat-icon { font-size: 28px; width: 28px; height: 28px; margin-bottom: 8px; }

    .detail-panel { position: relative; }
    .close-btn { position: absolute; right: 8px; top: 8px; }
    .detail-header { display: flex; gap: 8px; margin-bottom: 12px; }
    .detail-panel h2 { margin: 0 0 8px; font-size: 18px; font-weight: 700; }
    .detail-desc { color: #64748b; font-size: 14px; line-height: 1.6; margin: 0 0 16px; }

    .detail-meta { display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px; }
    .meta-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #64748b; }
    .meta-item mat-icon { font-size: 18px; width: 18px; height: 18px; color: #94a3b8; }

    .comments-section { border-top: 1px solid #e5e7eb; padding-top: 16px; }
    :host-context(.dark-theme) .comments-section { border-top-color: #313244; }
    .comments-section h3 { margin: 0 0 12px; font-size: 14px; font-weight: 600; }
    .comment-count { font-weight: 400; color: #94a3b8; }

    .comment-list { display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px; }
    .comment { display: flex; gap: 10px; }
    .comment-avatar {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      color: white;
      display: grid;
      place-items: center;
      font-size: 12px;
      font-weight: 700;
      flex-shrink: 0;
    }
    .comment-body { flex: 1; }
    .comment-header { display: flex; justify-content: space-between; margin-bottom: 4px; }
    .comment-header strong { font-size: 12px; color: #1e293b; }
    :host-context(.dark-theme) .comment-header strong { color: #e2e8f0; }
    .comment-header span { font-size: 11px; color: #94a3b8; }
    .comment p { margin: 0; font-size: 13px; color: #475569; line-height: 1.5; }

    .comment-form { margin-top: 8px; }
    .comment-form button { align-self: flex-end; }

    .mini-loading { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #94a3b8; margin-bottom: 12px; }

    .loading {
      min-height: 400px;
      display: grid;
      place-items: center;
      gap: 12px;
      color: #64748b;
      background: white;
      border-radius: 16px;
      border: 1px solid #e5e7eb;
    }

    @media (max-width: 1200px) {
      .workspace { grid-template-columns: 260px 1fr; }
      .detail-panel { grid-column: 1 / -1; }
    }
    @media (max-width: 820px) {
      .workspace { grid-template-columns: 1fr; }
      .board { grid-template-columns: repeat(5, 220px); }
    }
  `],
})
export class TasksComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private store = inject(Store<AppState>);
  private commentService = inject(CommentService);

  columns: BoardColumn[] = [
    { status: 'BACKLOG', title: 'Backlog', hint: 'Ideas and intake', color: '#94a3b8' },
    { status: 'TODO', title: 'To Do', hint: 'Ready to start', color: '#f59e0b' },
    { status: 'IN_PROGRESS', title: 'In Progress', hint: 'Actively building', color: '#3b82f6' },
    { status: 'REVIEW', title: 'Review', hint: 'Needs feedback', color: '#8b5cf6' },
    { status: 'DONE', title: 'Done', hint: 'Shipped work', color: '#10b981' },
  ];
  priorities: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  columnIds = this.columns.map((c) => c.status);

  projects: Project[] = [];
  tasks: Task[] = [];
  comments: Comment[] = [];
  selectedProjectId = '';
  selectedTask: Task | null = null;
  loading = true;
  loadingComments = false;
  savingTask = false;
  savingComment = false;

  loading$ = this.store.select(selectTasksLoading);

  taskForm = this.fb.group({
    projectId: ['', Validators.required],
    title: ['', [Validators.required, Validators.maxLength(200)]],
    description: [''],
    status: ['TODO' as TaskStatus, Validators.required],
    priority: ['MEDIUM' as Priority, Validators.required],
  });

  commentForm = this.fb.group({
    content: ['', [Validators.required, Validators.maxLength(4000)]],
  });

  ngOnInit() {
    this.selectedProjectId = this.route.snapshot.queryParamMap.get('projectId') || '';
    this.store.dispatch(ProjectsActions.loadProjects({}));
    this.store.select(selectProjects).subscribe((p) => (this.projects = p));
    this.store.select(selectTasks).subscribe((t) => {
      this.tasks = t;
      this.loading = false;
    });
    this.loadTasks();
  }

  onFilterChange() {
    this.loadTasks();
  }

  loadTasks() {
    this.loading = true;
    this.selectedTask = null;
    this.store.dispatch(
      TasksActions.loadTasks({
        projectId: this.selectedProjectId || undefined,
      }),
    );
  }

  tasksByStatus(status: TaskStatus) {
    return this.tasks.filter((t) => t.status === status);
  }

  projectName(projectId: string) {
    return this.projects.find((p) => p.id === projectId)?.name || 'Project';
  }

  formatStatus(status: string): string {
    return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  }

  formatPriority(priority: string): string {
    return priority.charAt(0) + priority.slice(1).toLowerCase();
  }

  isOverdue(dueDate: string): boolean {
    return new Date(dueDate) < new Date();
  }

  createTask() {
    if (this.taskForm.invalid) return;
    const value = this.taskForm.getRawValue();
    this.savingTask = true;
    this.store.dispatch(
      TasksActions.createTask({
        projectId: value.projectId!,
        request: {
          title: value.title!,
          description: value.description || undefined,
          status: value.status!,
          priority: value.priority!,
        },
      }),
    );
    this.taskForm.patchValue({ title: '', description: '', status: 'TODO', priority: 'MEDIUM' });
    this.savingTask = false;
  }

  drop(event: CdkDragDrop<Task[]>, status: TaskStatus) {
    const task = event.item.data as Task | undefined;
    const movedTask = task || event.previousContainer.data[event.previousIndex];
    if (!movedTask || movedTask.status === status) return;

    this.store.dispatch(
      TasksActions.moveTask({
        id: movedTask.id,
        request: { newStatus: status },
      }),
    );
  }

  selectTask(task: Task) {
    this.selectedTask = task;
    this.loadComments(task.id);
  }

  loadComments(taskId: string) {
    this.loadingComments = true;
    this.commentService.getForTask(taskId).subscribe({
      next: (comments) => {
        this.comments = comments;
        this.loadingComments = false;
      },
      error: () => {
        this.comments = [];
        this.loadingComments = false;
      },
    });
  }

  addComment() {
    if (!this.selectedTask || this.commentForm.invalid) return;
    this.savingComment = true;
    this.commentService.create(this.selectedTask.id, { content: this.commentForm.value.content! }).subscribe({
      next: (comment) => {
        this.comments = [...this.comments, comment];
        this.commentForm.reset();
        this.savingComment = false;
      },
      error: () => {
        this.savingComment = false;
      },
    });
  }
}
