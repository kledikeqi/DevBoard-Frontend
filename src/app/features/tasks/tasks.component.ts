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
import { Comment } from '../../core/models/comment.model';
import { Project } from '../../core/models/project.model';
import { Priority, Task, TaskStatus } from '../../core/models/task.model';
import { CommentService } from '../../core/services/comment.service';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { ToastService } from '../../core/services/toast.service';

type BoardColumn = { status: TaskStatus; title: string; hint: string };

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
    MatSelectModule
  ],
  template: `
    <main class="board-shell">
      <section class="board-header">
        <div>
          <p class="eyebrow">Delivery</p>
          <h1>Task board</h1>
          <p class="subtitle">Drag tasks across the workflow and keep comments close to the work.</p>
        </div>
        <mat-form-field appearance="outline">
          <mat-label>Project</mat-label>
          <mat-select [(ngModel)]="selectedProjectId" (selectionChange)="loadTasks()">
            <mat-option value="">All projects</mat-option>
            <mat-option *ngFor="let project of projects" [value]="project.id">{{ project.name }}</mat-option>
          </mat-select>
        </mat-form-field>
      </section>

      <section class="workspace">
        <aside class="create-panel">
          <h2>New task</h2>
          <form [formGroup]="taskForm" (ngSubmit)="createTask()">
            <mat-form-field appearance="outline">
              <mat-label>Project</mat-label>
              <mat-select formControlName="projectId">
                <mat-option *ngFor="let project of projects" [value]="project.id">{{ project.name }}</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Title</mat-label>
              <input matInput formControlName="title">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Description</mat-label>
              <textarea matInput formControlName="description" rows="3"></textarea>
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
                  <mat-option *ngFor="let priority of priorities" [value]="priority">{{ priority }}</mat-option>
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

        <section class="board" *ngIf="!loading; else loadingState">
          <div
            class="column"
            *ngFor="let column of columns"
            cdkDropList
            [id]="column.status"
            [cdkDropListData]="tasksByStatus(column.status)"
            [cdkDropListConnectedTo]="columnIds"
            (cdkDropListDropped)="drop($event, column.status)">
            <header>
              <div>
                <h2>{{ column.title }}</h2>
                <span>{{ column.hint }}</span>
              </div>
              <strong>{{ tasksByStatus(column.status).length }}</strong>
            </header>

            <article
              class="task-card"
              *ngFor="let task of tasksByStatus(column.status)"
              cdkDrag
              (click)="selectTask(task)"
              [class.selected]="selectedTask?.id === task.id">
              <div class="task-top">
                <h3>{{ task.title }}</h3>
                <mat-chip class="priority priority-{{ task.priority.toLowerCase() }}">{{ task.priority }}</mat-chip>
              </div>
              <p>{{ task.description || 'No description.' }}</p>
              <footer>
                <span>{{ task.projectName || projectName(task.projectId) }}</span>
                <span *ngIf="task.dueDate">Due {{ task.dueDate | date:'MMM d' }}</span>
              </footer>
            </article>
          </div>
        </section>

        <ng-template #loadingState>
          <section class="loading">
            <mat-spinner diameter="36"></mat-spinner>
            <span>Loading board...</span>
          </section>
        </ng-template>

        <aside class="detail-panel" *ngIf="selectedTask">
          <button mat-icon-button class="close-btn" (click)="selectedTask = null" aria-label="Close task details">
            <mat-icon>close</mat-icon>
          </button>
          <p class="eyebrow">Task detail</p>
          <h2>{{ selectedTask.title }}</h2>
          <p class="detail-copy">{{ selectedTask.description || 'No description yet.' }}</p>
          <div class="detail-meta">
            <span>{{ selectedTask.status }}</span>
            <span>{{ selectedTask.priority }}</span>
          </div>

          <section class="comments">
            <h3>Comments</h3>
            <div *ngIf="loadingComments" class="mini-loading">Loading comments...</div>
            <article *ngFor="let comment of comments" class="comment">
              <strong>{{ comment.authorName }}</strong>
              <p>{{ comment.content }}</p>
              <span>{{ comment.createdAt | date:'short' }}</span>
            </article>
            <form [formGroup]="commentForm" (ngSubmit)="addComment()">
              <mat-form-field appearance="outline">
                <mat-label>Add comment</mat-label>
                <textarea matInput formControlName="content" rows="3"></textarea>
              </mat-form-field>
              <button mat-stroked-button color="primary" [disabled]="commentForm.invalid || savingComment">
                <mat-icon>send</mat-icon>
                Send
              </button>
            </form>
          </section>
        </aside>
      </section>
    </main>
  `,
  styles: [`
    .board-shell { min-height: 100vh; padding: 28px; background: #f6f7fb; color: #192033; }
    .board-header { max-width: 1440px; margin: 0 auto 24px; display: flex; justify-content: space-between; gap: 18px; align-items: end; }
    .board-header mat-form-field { width: 280px; }
    .eyebrow { margin: 0 0 6px; font-size: 12px; font-weight: 700; color: #0f766e; text-transform: uppercase; }
    h1 { margin: 0; font-size: 32px; font-weight: 700; letter-spacing: 0; }
    .subtitle { margin: 8px 0 0; color: #667085; }
    .workspace { max-width: 1440px; margin: 0 auto; display: grid; grid-template-columns: 300px minmax(0, 1fr) 340px; gap: 18px; align-items: start; }
    .create-panel, .detail-panel { background: #fff; border: 1px solid #e4e7ec; border-radius: 8px; padding: 18px; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06); }
    .create-panel h2, .detail-panel h2 { margin: 0 0 16px; font-size: 20px; }
    form { display: flex; flex-direction: column; gap: 10px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    button[type="submit"], .create-panel button { height: 42px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
    .board { min-width: 0; display: grid; grid-template-columns: repeat(5, minmax(210px, 1fr)); gap: 12px; overflow-x: auto; padding-bottom: 8px; }
    .column { min-height: 620px; background: #eef2f6; border: 1px solid #dbe3ea; border-radius: 8px; padding: 10px; }
    .column header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .column h2 { margin: 0; font-size: 15px; font-weight: 800; }
    .column header span { font-size: 12px; color: #667085; }
    .column strong { min-width: 28px; height: 28px; display: grid; place-items: center; border-radius: 999px; background: #fff; color: #475467; }
    .task-card { background: #fff; border: 1px solid #e4e7ec; border-radius: 8px; padding: 12px; margin-bottom: 10px; cursor: pointer; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06); }
    .task-card.selected { border-color: #0f766e; box-shadow: 0 0 0 2px rgba(15, 118, 110, 0.18); }
    .task-top { display: flex; justify-content: space-between; gap: 8px; align-items: start; }
    .task-card h3 { margin: 0; font-size: 14px; font-weight: 750; line-height: 1.35; }
    .task-card p { margin: 8px 0 12px; color: #667085; font-size: 13px; line-height: 1.45; }
    .task-card footer { display: flex; justify-content: space-between; gap: 8px; color: #98a2b3; font-size: 12px; }
    .priority { height: 22px; font-size: 11px; }
    .priority-low { background: #ecfdf3; color: #027a48; }
    .priority-medium { background: #eff8ff; color: #175cd3; }
    .priority-high { background: #fff4e5; color: #b54708; }
    .priority-critical { background: #fef3f2; color: #b42318; }
    .detail-panel { position: relative; }
    .close-btn { position: absolute; right: 8px; top: 8px; }
    .detail-copy { color: #667085; line-height: 1.5; }
    .detail-meta { display: flex; gap: 8px; margin: 16px 0; }
    .detail-meta span { border: 1px solid #d0d5dd; border-radius: 999px; padding: 4px 10px; font-size: 12px; color: #475467; }
    .comments { border-top: 1px solid #e4e7ec; padding-top: 16px; }
    .comments h3 { margin: 0 0 12px; font-size: 16px; }
    .comment { border: 1px solid #e4e7ec; border-radius: 8px; padding: 10px; margin-bottom: 10px; background: #fcfcfd; }
    .comment strong { font-size: 13px; }
    .comment p { margin: 6px 0; color: #344054; }
    .comment span, .mini-loading { font-size: 12px; color: #98a2b3; }
    .loading { min-height: 420px; display: grid; place-items: center; gap: 10px; color: #667085; background: #fff; border-radius: 8px; }
    @media (max-width: 1180px) {
      .workspace { grid-template-columns: 280px 1fr; }
      .detail-panel { grid-column: 1 / -1; }
    }
    @media (max-width: 820px) {
      .board-shell { padding: 18px; }
      .board-header { display: block; }
      .board-header mat-form-field { width: 100%; margin-top: 16px; }
      .workspace { grid-template-columns: 1fr; }
      .board { grid-template-columns: repeat(5, 240px); }
    }
  `]
})
export class TasksComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);
  private commentService = inject(CommentService);
  private toast = inject(ToastService);

  columns: BoardColumn[] = [
    { status: 'BACKLOG', title: 'Backlog', hint: 'Ideas and intake' },
    { status: 'TODO', title: 'To do', hint: 'Ready to start' },
    { status: 'IN_PROGRESS', title: 'In progress', hint: 'Actively building' },
    { status: 'REVIEW', title: 'Review', hint: 'Needs feedback' },
    { status: 'DONE', title: 'Done', hint: 'Shipped work' }
  ];
  priorities: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  columnIds = this.columns.map(column => column.status);

  projects: Project[] = [];
  tasks: Task[] = [];
  comments: Comment[] = [];
  selectedProjectId = '';
  selectedTask: Task | null = null;
  loading = true;
  loadingComments = false;
  savingTask = false;
  savingComment = false;

  taskForm = this.fb.group({
    projectId: ['', Validators.required],
    title: ['', [Validators.required, Validators.maxLength(200)]],
    description: [''],
    status: ['TODO' as TaskStatus, Validators.required],
    priority: ['MEDIUM' as Priority, Validators.required]
  });

  commentForm = this.fb.group({
    content: ['', [Validators.required, Validators.maxLength(4000)]]
  });

  ngOnInit() {
    this.selectedProjectId = this.route.snapshot.queryParamMap.get('projectId') || '';
    this.loadProjects();
    this.loadTasks();
  }

  loadProjects() {
    this.projectService.getAll().subscribe({
      next: projects => {
        this.projects = projects;
        const firstProjectId = this.selectedProjectId || projects[0]?.id || '';
        this.taskForm.patchValue({ projectId: firstProjectId });
      },
      error: () => this.toast.error('Could not load projects')
    });
  }

  loadTasks() {
    this.loading = true;
    this.selectedTask = null;
    this.taskService.getAll(this.selectedProjectId ? { projectId: this.selectedProjectId } : undefined).subscribe({
      next: tasks => {
        this.tasks = tasks;
        this.loading = false;
      },
      error: () => {
        this.tasks = [];
        this.loading = false;
        this.toast.error('Could not load tasks');
      }
    });
  }

  tasksByStatus(status: TaskStatus) {
    return this.tasks.filter(task => task.status === status);
  }

  projectName(projectId: string) {
    return this.projects.find(project => project.id === projectId)?.name || 'Project';
  }

  createTask() {
    if (this.taskForm.invalid) return;
    const value = this.taskForm.getRawValue();
    this.savingTask = true;
    this.taskService.create(value.projectId!, {
      title: value.title!,
      description: value.description || undefined,
      status: value.status!,
      priority: value.priority!
    }).subscribe({
      next: task => {
        this.tasks = [task, ...this.tasks];
        this.taskForm.patchValue({ title: '', description: '', status: 'TODO', priority: 'MEDIUM' });
        this.savingTask = false;
        this.toast.success('Task added');
      },
      error: () => {
        this.savingTask = false;
        this.toast.error('Could not add task');
      }
    });
  }

  drop(event: CdkDragDrop<Task[]>, status: TaskStatus) {
    const task = event.item.data as Task | undefined;
    const movedTask = task || event.previousContainer.data[event.previousIndex];
    if (!movedTask || movedTask.status === status) return;

    const previousStatus = movedTask.status;
    this.tasks = this.tasks.map(item => item.id === movedTask.id ? { ...item, status } : item);
    this.taskService.move(movedTask.id, { newStatus: status }).subscribe({
      next: updated => {
        this.tasks = this.tasks.map(item => item.id === updated.id ? updated : item);
        if (this.selectedTask?.id === updated.id) this.selectedTask = updated;
      },
      error: () => {
        this.tasks = this.tasks.map(item => item.id === movedTask.id ? { ...item, status: previousStatus } : item);
        this.toast.error('Could not move task');
      }
    });
  }

  selectTask(task: Task) {
    this.selectedTask = task;
    this.loadComments(task.id);
  }

  loadComments(taskId: string) {
    this.loadingComments = true;
    this.commentService.getForTask(taskId).subscribe({
      next: comments => {
        this.comments = comments;
        this.loadingComments = false;
      },
      error: () => {
        this.comments = [];
        this.loadingComments = false;
        this.toast.error('Could not load comments');
      }
    });
  }

  addComment() {
    if (!this.selectedTask || this.commentForm.invalid) return;
    this.savingComment = true;
    this.commentService.create(this.selectedTask.id, { content: this.commentForm.value.content! }).subscribe({
      next: comment => {
        this.comments = [...this.comments, comment];
        this.commentForm.reset();
        this.savingComment = false;
      },
      error: () => {
        this.savingComment = false;
        this.toast.error('Could not add comment');
      }
    });
  }
}
