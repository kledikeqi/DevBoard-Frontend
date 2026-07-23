import { createFeature, createReducer, on, createSelector } from '@ngrx/store';
import { Task, TaskStatus } from '../../core/models/task.model';
import { TasksActions } from './tasks.actions';

export interface TasksState {
  tasks: Task[];
  selectedTask: Task | null;
  loading: boolean;
  error: string | null;
  filters: {
    projectId: string;
    status: string;
    assigneeId: string;
  };
}

const initialState: TasksState = {
  tasks: [],
  selectedTask: null,
  loading: false,
  error: null,
  filters: { projectId: '', status: '', assigneeId: '' },
};

export const tasksReducer = createReducer(
  initialState,
  on(TasksActions.loadTasks, (state, filters) => ({ ...state, loading: true, error: null, filters: { ...state.filters, ...filters } })),
  on(TasksActions.loadTasksSuccess, (state, { tasks }) => ({ ...state, tasks, loading: false })),
  on(TasksActions.loadTasksFailure, (state, { error }) => ({ ...state, loading: false, error })),
  on(TasksActions.loadTaskSuccess, (state, { task }) => ({
    ...state,
    tasks: state.tasks.map((t) => (t.id === task.id ? task : t)),
    selectedTask: state.selectedTask?.id === task.id ? task : state.selectedTask,
  })),
  on(TasksActions.createTaskSuccess, (state, { task }) => ({
    ...state, tasks: [task, ...state.tasks],
  })),
  on(TasksActions.updateTaskSuccess, (state, { task }) => ({
    ...state,
    tasks: state.tasks.map((t) => (t.id === task.id ? task : t)),
    selectedTask: state.selectedTask?.id === task.id ? task : state.selectedTask,
  })),
  on(TasksActions.moveTask, (state, { id, request }) => ({
    ...state,
    tasks: state.tasks.map((t) => (t.id === id ? { ...t, status: request.newStatus } : t)),
    selectedTask: state.selectedTask?.id === id ? { ...state.selectedTask, status: request.newStatus } : state.selectedTask,
  })),
  on(TasksActions.moveTaskSuccess, (state, { task }) => ({
    ...state,
    tasks: state.tasks.map((t) => (t.id === task.id ? task : t)),
    selectedTask: state.selectedTask?.id === task.id ? task : state.selectedTask,
  })),
  on(TasksActions.moveTaskFailure, (state, { id, previousStatus }) => ({
    ...state,
    tasks: state.tasks.map((t) => (t.id === id ? { ...t, status: previousStatus } : t)),
  })),
  on(TasksActions.deleteTaskSuccess, (state, { id }) => ({
    ...state,
    tasks: state.tasks.filter((t) => t.id !== id),
    selectedTask: state.selectedTask?.id === id ? null : state.selectedTask,
  })),
  on(TasksActions.selectTask, (state, { task }) => ({ ...state, selectedTask: task })),
);

export const tasksFeature = createFeature({
  name: 'tasks',
  reducer: tasksReducer,
});

export const {
  selectTasks,
  selectSelectedTask,
  selectLoading: selectTasksLoading,
  selectError: selectTasksError,
  selectFilters: selectTaskFilters,
} = tasksFeature;

export const selectTasksByStatus = (status: TaskStatus) =>
  createSelector(selectTasks, (tasks: Task[]) => tasks.filter((t) => t.status === status));
