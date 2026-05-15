import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Project, CreateProjectRequest, UpdateProjectRequest } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private api = inject(ApiService);

  /** Fetch projects */
  getAll(teamId?: string): Observable<Project[]> {
    const params = teamId ? { teamId } : undefined;
    return this.api.get<Project[]>('/projects', params);
  }

  /** Fetch project by ID */
  getById(id: string): Observable<Project> {
    return this.api.get<Project>(`/projects/${id}`);
  }

  /** Create project */
  create(teamId: string, request: CreateProjectRequest): Observable<Project> {
    return this.api.post<Project>(`/projects?teamId=${teamId}`, request);
  }

  /** Update project */
  update(id: string, request: UpdateProjectRequest): Observable<Project> {
    return this.api.put<Project>(`/projects/${id}`, request);
  }

  /** Delete project */
  delete(id: string): Observable<void> {
    return this.api.delete<void>(`/projects/${id}`);
  }
}