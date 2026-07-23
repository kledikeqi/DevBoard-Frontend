import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Task, TaskStatus, CreateTaskRequest, MoveTaskRequest } from '../../core/models/task.model';

export const TasksActions = createActionGroup({
  source: 'Tasks',
  events: {
    'Load Tasks': props<{ projectId?: string; status?: string; assigneeId?: string }>(),
    'Load Tasks Success': props<{ tasks: Task[] }>(),
    'Load Tasks Failure': props<{ error: string }>(),
    'Load Task': props<{ id: string }>(),
    'Load Task Success': props<{ task: Task }>(),
    'Load Task Failure': props<{ error: string }>(),
    'Create Task': props<{ projectId: string; request: CreateTaskRequest }>(),
    'Create Task Success': props<{ task: Task }>(),
    'Create Task Failure': props<{ error: string }>(),
    'Update Task': props<{ id: string; request: Partial<Task> }>(),
    'Update Task Success': props<{ task: Task }>(),
    'Update Task Failure': props<{ error: string }>(),
    'Move Task': props<{ id: string; request: MoveTaskRequest }>(),
    'Move Task Success': props<{ task: Task }>(),
    'Move Task Failure': props<{ id: string; previousStatus: TaskStatus; error: string }>(),
    'Delete Task': props<{ id: string }>(),
    'Delete Task Success': props<{ id: string }>(),
    'Delete Task Failure': props<{ error: string }>(),
    'Select Task': props<{ task: Task | null }>(),
  },
});
