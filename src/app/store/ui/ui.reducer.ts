import { createFeature, createReducer, on } from '@ngrx/store';
import { toggleTheme, setThemeAction } from './ui.actions';

export interface UiState {
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
}

const savedTheme = (typeof localStorage !== 'undefined' ? localStorage.getItem('devboard_theme') : null) as 'light' | 'dark' | null;

const initialState: UiState = {
  theme: savedTheme || 'light',
  sidebarCollapsed: false,
};

const uiReducer = createReducer(
  initialState,
  on(toggleTheme, (state) => {
    const newTheme = state.theme === 'light' ? 'dark' : 'light';
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('devboard_theme', newTheme);
    }
    return { ...state, theme: newTheme };
  }),
  on(setThemeAction, (state, { theme }) => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('devboard_theme', theme);
    }
    return { ...state, theme };
  }),
);

export const uiFeature = createFeature({
  name: 'ui',
  reducer: uiReducer,
});

export const { selectTheme } = uiFeature;
