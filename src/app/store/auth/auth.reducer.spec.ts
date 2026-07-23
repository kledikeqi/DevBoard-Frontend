import { authReducer, AuthState } from './auth.reducer';
import { AuthActions } from './auth.actions';

describe('Auth Reducer', () => {
  const initialState: AuthState = {
    user: null,
    token: null,
    loading: false,
    error: null,
    isAuthenticated: false,
  };

  it('should return the initial state', () => {
    const result = authReducer(undefined, { type: '@@init' });
    expect(result.isAuthenticated).toBeFalsy();
    expect(result.loading).toBeFalsy();
  });

  it('should set loading on login', () => {
    const result = authReducer(initialState, AuthActions.login({ email: 'a@b.com', password: 'pass' }));
    expect(result.loading).toBeTruthy();
    expect(result.error).toBeNull();
  });

  it('should handle login success', () => {
    const user = { id: '1', email: 'a@b.com', firstName: 'A', lastName: 'B' };
    const result = authReducer(initialState, AuthActions.loginSuccess({ user, token: 'token123' }));
    expect(result.user).toEqual(user);
    expect(result.token).toBe('token123');
    expect(result.isAuthenticated).toBeTruthy();
    expect(result.loading).toBeFalsy();
  });

  it('should handle login failure', () => {
    const result = authReducer({ ...initialState, loading: true }, AuthActions.loginFailure({ error: 'Invalid' }));
    expect(result.error).toBe('Invalid');
    expect(result.loading).toBeFalsy();
    expect(result.isAuthenticated).toBeFalsy();
  });

  it('should handle register success', () => {
    const user = { id: '2', email: 'x@y.com', firstName: 'X', lastName: 'Y' };
    const result = authReducer(initialState, AuthActions.registerSuccess({ user, token: 'reg-token' }));
    expect(result.user).toEqual(user);
    expect(result.isAuthenticated).toBeTruthy();
  });

  it('should handle logout', () => {
    const loggedIn: AuthState = {
      user: { id: '1', email: 'a@b.com', firstName: 'A', lastName: 'B' },
      token: 'token',
      loading: false,
      error: null,
      isAuthenticated: true,
    };
    const result = authReducer(loggedIn, AuthActions.logout());
    expect(result.isAuthenticated).toBeFalsy();
    expect(result.user).toBeNull();
    expect(result.token).toBeNull();
  });
});
