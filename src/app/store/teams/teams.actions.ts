import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Team } from '../../core/models/team.model';

export const TeamsActions = createActionGroup({
  source: 'Teams',
  events: {
    'Load Teams': emptyProps(),
    'Load Teams Success': props<{ teams: Team[] }>(),
    'Load Teams Failure': props<{ error: string }>(),
    'Create Team': props<{ name: string; description?: string }>(),
    'Create Team Success': props<{ team: Team }>(),
    'Create Team Failure': props<{ error: string }>(),
    'Update Team': props<{ id: string; name?: string; description?: string }>(),
    'Update Team Success': props<{ team: Team }>(),
    'Update Team Failure': props<{ error: string }>(),
    'Delete Team': props<{ id: string }>(),
    'Delete Team Success': props<{ id: string }>(),
    'Delete Team Failure': props<{ error: string }>(),
  },
});
