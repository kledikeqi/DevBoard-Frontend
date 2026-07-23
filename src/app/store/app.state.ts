import { ActionReducerMap } from '@ngrx/store';
import { AuthState, authFeature } from './auth/auth.reducer';
import { ProjectsState, projectsFeature } from './projects/projects.reducer';
import { TasksState, tasksFeature } from './tasks/tasks.reducer';
import { TeamsState, teamsFeature } from './teams/teams.reducer';
import { UiState, uiFeature } from './ui/ui.reducer';

export interface AppState {
  auth: AuthState;
  projects: ProjectsState;
  tasks: TasksState;
  teams: TeamsState;
  ui: UiState;
}

export const reducers: ActionReducerMap<AppState> = {
  auth: authFeature.reducer,
  projects: projectsFeature.reducer,
  tasks: tasksFeature.reducer,
  teams: teamsFeature.reducer,
  ui: uiFeature.reducer,
};
