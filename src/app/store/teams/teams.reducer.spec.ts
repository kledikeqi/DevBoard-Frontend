import { teamsReducer, TeamsState } from './teams.reducer';
import { TeamsActions } from './teams.actions';
import { Team } from '../../core/models/team.model';

describe('Teams Reducer', () => {
  const initialState: TeamsState = {
    teams: [],
    loading: false,
    error: null,
  };

  const mockTeam: Team = {
    id: '1',
    name: 'Frontend Team',
    ownerId: 'u1',
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
  };

  it('should return initial state', () => {
    const result = teamsReducer(undefined, { type: '@@init' });
    expect(result.teams).toEqual([]);
  });

  it('should load teams', () => {
    const result = teamsReducer(initialState, TeamsActions.loadTeamsSuccess({ teams: [mockTeam] }));
    expect(result.teams.length).toBe(1);
    expect(result.loading).toBeFalsy();
  });

  it('should add team on create success', () => {
    const result = teamsReducer(initialState, TeamsActions.createTeamSuccess({ team: mockTeam }));
    expect(result.teams.length).toBe(1);
  });

  it('should update team', () => {
    const updated = { ...mockTeam, name: 'Updated Team' };
    const result = teamsReducer(
      { ...initialState, teams: [mockTeam] },
      TeamsActions.updateTeamSuccess({ team: updated }),
    );
    expect(result.teams[0].name).toBe('Updated Team');
  });

  it('should delete team', () => {
    const result = teamsReducer(
      { ...initialState, teams: [mockTeam] },
      TeamsActions.deleteTeamSuccess({ id: '1' }),
    );
    expect(result.teams.length).toBe(0);
  });

  it('should set error on failure', () => {
    const result = teamsReducer(
      { ...initialState, loading: true },
      TeamsActions.loadTeamsFailure({ error: 'Failed' }),
    );
    expect(result.error).toBe('Failed');
    expect(result.loading).toBeFalsy();
  });
});
