import { createAction, props } from '@ngrx/store';

export const toggleTheme = createAction('[UI] Toggle Theme');
export const setThemeAction = createAction('[UI] Set Theme', props<{ theme: 'light' | 'dark' }>());
