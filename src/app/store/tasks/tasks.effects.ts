import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { TaskService } from '../../core/services/task.service';
import { ToastService } from '../../core/services/toast.service';
import { TasksActions } from './tasks.actions';

@Injectable()
export class TasksEffects {
  private actions$ = inject(Actions);
  private taskService = inject(TaskService);
  private toast = inject(ToastService);

  loadTasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.loadTasks),
      switchMap(({ projectId, status, assigneeId }) =>
        this.taskService.getAll({ projectId, status, assigneeId }).pipe(
          map((tasks) => TasksActions.loadTasksSuccess({ tasks })),
          catchError((err) => of(TasksActions.loadTasksFailure({ error: err.error?.message || 'Failed to load tasks' })))
        )
      )
    )
  );

  createTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.createTask),
      switchMap(({ projectId, request }) =>
        this.taskService.create(projectId, request).pipe(
          map((task) => TasksActions.createTaskSuccess({ task })),
          catchError((err) => of(TasksActions.createTaskFailure({ error: err.error?.message || 'Failed to create task' })))
        )
      )
    )
  );

  createTaskSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TasksActions.createTaskSuccess),
        tap(() => this.toast.success('Task created'))
      ),
    { dispatch: false }
  );

  createTaskFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TasksActions.createTaskFailure),
        tap(({ error }) => this.toast.error(error))
      ),
    { dispatch: false }
  );

  updateTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.updateTask),
      switchMap(({ id, request }) =>
        this.taskService.update(id, request).pipe(
          map((task) => TasksActions.updateTaskSuccess({ task })),
          catchError((err) => of(TasksActions.updateTaskFailure({ error: err.error?.message || 'Failed to update task' })))
        )
      )
    )
  );

  updateTaskSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TasksActions.updateTaskSuccess),
        tap(() => this.toast.success('Task updated'))
      ),
    { dispatch: false }
  );

  moveTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.moveTask),
      switchMap(({ id, request }) =>
        this.taskService.move(id, request).pipe(
          map((task) => TasksActions.moveTaskSuccess({ task })),
          catchError((err) => of(TasksActions.moveTaskFailure({ id, previousStatus: request.newStatus, error: err.error?.message || 'Failed to move task' })))
        )
      )
    )
  );

  moveTaskFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TasksActions.moveTaskFailure),
        tap(({ error }) => this.toast.error(error))
      ),
    { dispatch: false }
  );

  deleteTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.deleteTask),
      switchMap(({ id }) =>
        this.taskService.delete(id).pipe(
          map(() => TasksActions.deleteTaskSuccess({ id })),
          catchError((err) => of(TasksActions.deleteTaskFailure({ error: err.error?.message || 'Failed to delete task' })))
        )
      )
    )
  );

  deleteTaskSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TasksActions.deleteTaskSuccess),
        tap(() => this.toast.success('Task deleted'))
      ),
    { dispatch: false }
  );

  deleteTaskFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TasksActions.deleteTaskFailure),
        tap(({ error }) => this.toast.error(error))
      ),
    { dispatch: false }
  );
}
