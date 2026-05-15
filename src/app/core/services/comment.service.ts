import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Comment, CreateCommentRequest } from '../models/comment.model';

@Injectable({ providedIn: 'root' })
export class CommentService {
  private api = inject(ApiService);

  getForTask(taskId: string): Observable<Comment[]> {
    return this.api.get<Comment[]>(`/tasks/${taskId}/comments`);
  }

  create(taskId: string, request: CreateCommentRequest): Observable<Comment> {
    return this.api.post<Comment>(`/tasks/${taskId}/comments`, request);
  }

  delete(id: string): Observable<void> {
    return this.api.delete<void>(`/comments/${id}`);
  }
}
