import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { TeamService } from '../../core/services/team.service';
import { ToastService } from '../../core/services/toast.service';
import { TeamsActions } from './teams.actions';

@Injectable()
export class TeamsEffects {
  private actions$ = inject(Actions);
  private teamService = inject(TeamService);
  private toast = inject(ToastService);

  loadTeams$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TeamsActions.loadTeams),
      switchMap(() =>
        this.teamService.getAll().pipe(
          map((teams) => TeamsActions.loadTeamsSuccess({ teams })),
          catchError((err) => of(TeamsActions.loadTeamsFailure({ error: err.error?.message || 'Failed to load teams' })))
        )
      )
    )
  );

  createTeam$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TeamsActions.createTeam),
      switchMap(({ name, description }) =>
        this.teamService.create({ name, description }).pipe(
          map((team) => TeamsActions.createTeamSuccess({ team })),
          catchError((err) => of(TeamsActions.createTeamFailure({ error: err.error?.message || 'Failed to create team' })))
        )
      )
    )
  );

  createTeamSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TeamsActions.createTeamSuccess),
        tap(() => this.toast.success('Team created'))
      ),
    { dispatch: false }
  );

  createTeamFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TeamsActions.createTeamFailure),
        tap(({ error }) => this.toast.error(error))
      ),
    { dispatch: false }
  );

  updateTeam$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TeamsActions.updateTeam),
      switchMap(({ id, name, description }) =>
        this.teamService.update(id, { name, description }).pipe(
          map((team) => TeamsActions.updateTeamSuccess({ team })),
          catchError((err) => of(TeamsActions.updateTeamFailure({ error: err.error?.message || 'Failed to update team' })))
        )
      )
    )
  );

  updateTeamSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TeamsActions.updateTeamSuccess),
        tap(() => this.toast.success('Team updated'))
      ),
    { dispatch: false }
  );

  deleteTeam$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TeamsActions.deleteTeam),
      switchMap(({ id }) =>
        this.teamService.delete(id).pipe(
          map(() => TeamsActions.deleteTeamSuccess({ id })),
          catchError((err) => of(TeamsActions.deleteTeamFailure({ error: err.error?.message || 'Failed to delete team' })))
        )
      )
    )
  );

  deleteTeamSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TeamsActions.deleteTeamSuccess),
        tap(() => this.toast.success('Team deleted'))
      ),
    { dispatch: false }
  );

  deleteTeamFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TeamsActions.deleteTeamFailure),
        tap(({ error }) => this.toast.error(error))
      ),
    { dispatch: false }
  );
}
