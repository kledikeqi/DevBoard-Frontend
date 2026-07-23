import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { ProjectService } from '../../core/services/project.service';
import { ToastService } from '../../core/services/toast.service';
import { Router } from '@angular/router';
import { ProjectsActions } from './projects.actions';

@Injectable()
export class ProjectsEffects {
  private actions$ = inject(Actions);
  private projectService = inject(ProjectService);
  private toast = inject(ToastService);
  private router = inject(Router);

  loadProjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.loadProjects),
      switchMap(({ teamId }) =>
        this.projectService.getAll(teamId).pipe(
          map((projects) => ProjectsActions.loadProjectsSuccess({ projects })),
          catchError((err) => of(ProjectsActions.loadProjectsFailure({ error: err.error?.message || 'Failed to load projects' })))
        )
      )
    )
  );

  createProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.createProject),
      switchMap(({ teamId, name, key, description }) =>
        this.projectService.create(teamId, { name, key, description }).pipe(
          map((project) => ProjectsActions.createProjectSuccess({ project })),
          catchError((err) => of(ProjectsActions.createProjectFailure({ error: err.error?.message || 'Failed to create project' })))
        )
      )
    )
  );

  createProjectSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProjectsActions.createProjectSuccess),
        tap(({ project }) => {
          this.toast.success(`Project "${project.name}" created!`);
          this.router.navigate(['/projects', project.id]);
        })
      ),
    { dispatch: false }
  );

  createProjectFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProjectsActions.createProjectFailure),
        tap(({ error }) => this.toast.error(error))
      ),
    { dispatch: false }
  );

  deleteProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.deleteProject),
      switchMap(({ id }) =>
        this.projectService.delete(id).pipe(
          map(() => ProjectsActions.deleteProjectSuccess({ id })),
          catchError((err) => of(ProjectsActions.deleteProjectFailure({ error: err.error?.message || 'Failed to delete project' })))
        )
      )
    )
  );

  deleteProjectSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProjectsActions.deleteProjectSuccess),
        tap(() => this.toast.success('Project deleted'))
      ),
    { dispatch: false }
  );

  deleteProjectFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProjectsActions.deleteProjectFailure),
        tap(({ error }) => this.toast.error(error))
      ),
    { dispatch: false }
  );
}
