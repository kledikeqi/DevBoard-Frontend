import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { 
  Task, 
  CreateTaskRequest, 
  UpdateTaskRequest, 
  MoveTaskRequest 
} from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private api = inject(ApiService);

  /** Fetch tasks with filters */
  getAll(params?: { 
    projectId?: string; 
    status?: string; 
    assigneeId?: string 
  }): Observable<Task[]> {
    return this.api.get<Task[]>('/tasks', params);
  }

  /** Fetch task by ID */
  getById(id: string): Observable<Task> {
    return this.api.get<Task>(`/tasks/${id}`);
  }

  /** Create task inside a project */
  create(projectId: string, request: CreateTaskRequest): Observable<Task> {
    return this.api.post<Task>(`/tasks?projectId=${projectId}`, request);
  }

  /** Update task details */
  update(id: string, request: UpdateTaskRequest): Observable<Task> {
    return this.api.put<Task>(`/tasks/${id}`, request);
  }

  /** Move task between columns */
  move(id: string, request: MoveTaskRequest): Observable<Task> {
    return this.api.patch<Task>(`/tasks/${id}/move`, request);
  }

  /** Assign task to user */
  assign(id: string, assigneeId: string): Observable<Task> {
    return this.api.patch<Task>(`/tasks/${id}/assign?assigneeId=${assigneeId}`, {});
  }

  /** Delete task */
  delete(id: string): Observable<void> {
    return this.api.delete<void>(`/tasks/${id}`);
  }
}
