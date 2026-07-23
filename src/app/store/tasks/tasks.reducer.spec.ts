import { tasksReducer, TasksState } from './tasks.reducer';
import { TasksActions } from './tasks.actions';
import { Task } from '../../core/models/task.model';

describe('Tasks Reducer', () => {
  const initialState: TasksState = {
    tasks: [],
    selectedTask: null,
    loading: false,
    error: null,
    filters: { projectId: '', status: '', assigneeId: '' },
  };

  const mockTask: Task = {
    id: '1',
    projectId: 'p1',
    createdById: 'u1',
    title: 'Test Task',
    status: 'TODO',
    priority: 'HIGH',
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
  };

  it('should return initial state', () => {
    const result = tasksReducer(undefined, { type: '@@init' });
    expect(result.tasks).toEqual([]);
    expect(result.loading).toBeFalsy();
  });

  it('should set loading on loadTasks', () => {
    const result = tasksReducer(initialState, TasksActions.loadTasks({ projectId: 'p1' }));
    expect(result.loading).toBeTruthy();
    expect(result.filters.projectId).toBe('p1');
  });

  it('should load tasks successfully', () => {
    const tasks = [mockTask];
    const result = tasksReducer(initialState, TasksActions.loadTasksSuccess({ tasks }));
    expect(result.tasks.length).toBe(1);
    expect(result.loading).toBeFalsy();
  });

  it('should add task on createTaskSuccess', () => {
    const newTask = { ...mockTask, id: '2', title: 'New Task' };
    const result = tasksReducer(
      { ...initialState, tasks: [mockTask] },
      TasksActions.createTaskSuccess({ task: newTask }),
    );
    expect(result.tasks.length).toBe(2);
    expect(result.tasks[0].id).toBe('2');
  });

  it('should optimistically move task', () => {
    const result = tasksReducer(
      { ...initialState, tasks: [mockTask] },
      TasksActions.moveTask({ id: '1', request: { newStatus: 'DONE' } }),
    );
    expect(result.tasks[0].status).toBe('DONE');
  });

  it('should revert task on moveTaskFailure', () => {
    const movedState: TasksState = {
      ...initialState,
      tasks: [{ ...mockTask, status: 'DONE' }],
    };
    const result = tasksReducer(
      movedState,
      TasksActions.moveTaskFailure({ id: '1', previousStatus: 'TODO', error: 'Failed' }),
    );
    expect(result.tasks[0].status).toBe('TODO');
  });

  it('should delete task on deleteTaskSuccess', () => {
    const result = tasksReducer(
      { ...initialState, tasks: [mockTask] },
      TasksActions.deleteTaskSuccess({ id: '1' }),
    );
    expect(result.tasks.length).toBe(0);
  });

  it('should update task on updateTaskSuccess', () => {
    const updated = { ...mockTask, title: 'Updated Title' };
    const result = tasksReducer(
      { ...initialState, tasks: [mockTask] },
      TasksActions.updateTaskSuccess({ task: updated }),
    );
    expect(result.tasks[0].title).toBe('Updated Title');
  });

  it('should select and deselect task', () => {
    let result = tasksReducer(initialState, TasksActions.selectTask({ task: mockTask }));
    expect(result.selectedTask?.id).toBe('1');

    result = tasksReducer(result, TasksActions.selectTask({ task: null }));
    expect(result.selectedTask).toBeNull();
  });
});
