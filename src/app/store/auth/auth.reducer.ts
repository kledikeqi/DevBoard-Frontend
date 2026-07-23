import { createFeature, createReducer, on } from '@ngrx/store';
import { User } from '../../core/models/auth.model';
import { AuthActions } from './auth.actions';

export interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  user: JSON.parse(localStorage.getItem('devboard_user') || 'null'),
  token: localStorage.getItem('devboard_token'),
  loading: false,
  error: null,
  isAuthenticated: !!localStorage.getItem('devboard_token'),
};

export const authReducer = createReducer(
  initialState,
  on(AuthActions.login, (state) => ({ ...state, loading: true, error: null })),
  on(AuthActions.loginSuccess, (state, { user, token }) => ({
    ...state, user, token, loading: false, error: null, isAuthenticated: true,
  })),
  on(AuthActions.loginFailure, (state, { error }) => ({
    ...state, loading: false, error, isAuthenticated: false,
  })),
  on(AuthActions.register, (state) => ({ ...state, loading: true, error: null })),
  on(AuthActions.registerSuccess, (state, { user, token }) => ({
    ...state, user, token, loading: false, error: null, isAuthenticated: true,
  })),
  on(AuthActions.registerFailure, (state, { error }) => ({
    ...state, loading: false, error, isAuthenticated: false,
  })),
  on(AuthActions.logout, () => initialState),
  on(AuthActions.loadUserSuccess, (state, { user }) => ({ ...state, user })),
);

export const authFeature = createFeature({
  name: 'auth',
  reducer: authReducer,
});

export const {
  selectUser,
  selectToken,
  selectIsAuthenticated,
  selectLoading: selectAuthLoading,
  selectError: selectAuthError,
} = authFeature;
