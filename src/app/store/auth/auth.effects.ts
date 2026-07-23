import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { AuthActions } from './auth.actions';

@Injectable()
export class AuthEffects {
  private actions$ = inject(Actions);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      switchMap(({ email, password }) =>
        this.auth.login({ email, password }).pipe(
          map((res) => {
            this.auth.saveSession(res);
            return AuthActions.loginSuccess({ user: res.user, token: res.token });
          }),
          catchError((err) => {
            const msg = err.error?.message || 'Invalid credentials';
            return of(AuthActions.loginFailure({ error: msg }));
          })
        )
      )
    )
  );

  loginSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess),
        tap(({ user }) => {
          this.toast.success(`Welcome back, ${user.firstName}!`);
          this.router.navigate(['/dashboard']);
        })
      ),
    { dispatch: false }
  );

  loginFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginFailure),
        tap(({ error }) => this.toast.error(error))
      ),
    { dispatch: false }
  );

  register$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.register),
      switchMap(({ email, password, firstName, lastName }) =>
        this.auth.register({ email, password, firstName, lastName }).pipe(
          map((res) => {
            this.auth.saveSession(res);
            return AuthActions.registerSuccess({ user: res.user, token: res.token });
          }),
          catchError((err) => {
            const msg = err.error?.message || 'Registration failed';
            return of(AuthActions.registerFailure({ error: msg }));
          })
        )
      )
    )
  );

  registerSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.registerSuccess),
        tap(() => {
          this.toast.success('Registration successful! Welcome to DevBoard.');
          this.router.navigate(['/dashboard']);
        })
      ),
    { dispatch: false }
  );

  registerFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.registerFailure),
        tap(({ error }) => this.toast.error(error))
      ),
    { dispatch: false }
  );

  logout$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.logout),
        tap(() => {
          this.auth.logout();
        })
      ),
    { dispatch: false }
  );
}
