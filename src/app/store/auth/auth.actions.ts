import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { User } from '../../core/models/auth.model';

export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    'Login': props<{ email: string; password: string }>(),
    'Login Success': props<{ user: User; token: string }>(),
    'Login Failure': props<{ error: string }>(),
    'Register': props<{ email: string; password: string; firstName: string; lastName: string }>(),
    'Register Success': props<{ user: User; token: string }>(),
    'Register Failure': props<{ error: string }>(),
    'Logout': emptyProps(),
    'Load User': emptyProps(),
    'Load User Success': props<{ user: User }>(),
  },
});
