import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Team, CreateTeamRequest, UpdateTeamRequest } from '../models/team.model';

@Injectable({ providedIn: 'root' })
export class TeamService {
  private api = inject(ApiService);

  getAll(): Observable<Team[]> {
    return this.api.get<Team[]>('/teams');
  }

  getById(id: string): Observable<Team> {
    return this.api.get<Team>(`/teams/${id}`);
  }

  create(request: CreateTeamRequest): Observable<Team> {
    return this.api.post<Team>('/teams', request);
  }

  update(id: string, request: UpdateTeamRequest): Observable<Team> {
    return this.api.put<Team>(`/teams/${id}`, request);
  }

  delete(id: string): Observable<void> {
    return this.api.delete<void>(`/teams/${id}`);
  }

  addMember(teamId: string, userId: string, role: string = 'MEMBER'): Observable<void> {
    return this.api.post<void>(`/teams/${teamId}/members`, { userId, role });
  }

  removeMember(teamId: string, userId: string): Observable<void> {
    return this.api.delete<void>(`/teams/${teamId}/members/${userId}`);
  }

  getMembers(teamId: string): Observable<any[]> {
    return this.api.get<any[]>(`/teams/${teamId}/members`);
  }
}
