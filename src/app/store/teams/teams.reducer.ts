import { createFeature, createReducer, on } from '@ngrx/store';
import { Team } from '../../core/models/team.model';
import { TeamsActions } from './teams.actions';

export interface TeamsState {
  teams: Team[];
  loading: boolean;
  error: string | null;
}

const initialState: TeamsState = {
  teams: [],
  loading: false,
  error: null,
};

export const teamsReducer = createReducer(
  initialState,
  on(TeamsActions.loadTeams, (state) => ({ ...state, loading: true, error: null })),
  on(TeamsActions.loadTeamsSuccess, (state, { teams }) => ({
    ...state, teams, loading: false,
  })),
  on(TeamsActions.loadTeamsFailure, (state, { error }) => ({
    ...state, loading: false, error,
  })),
  on(TeamsActions.createTeamSuccess, (state, { team }) => ({
    ...state, teams: [...state.teams, team], loading: false,
  })),
  on(TeamsActions.updateTeamSuccess, (state, { team }) => ({
    ...state, teams: state.teams.map((t) => (t.id === team.id ? team : t)),
  })),
  on(TeamsActions.deleteTeamSuccess, (state, { id }) => ({
    ...state, teams: state.teams.filter((t) => t.id !== id),
  })),
);

export const teamsFeature = createFeature({
  name: 'teams',
  reducer: teamsReducer,
});

export const {
  selectTeams,
  selectLoading: selectTeamsLoading,
  selectError: selectTeamsError,
} = teamsFeature;
