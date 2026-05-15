import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Team } from '../models/team.model';

@Injectable({ providedIn: 'root' })
export class TeamService {
  private api = inject(ApiService);

  getAll(): Observable<Team[]> {
    return this.api.get<Team[]>('/teams');
  }
}
