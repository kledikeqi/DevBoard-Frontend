import { projectsReducer, ProjectsState } from './projects.reducer';
import { ProjectsActions } from './projects.actions';
import { Project } from '../../core/models/project.model';

describe('Projects Reducer', () => {
  const initialState: ProjectsState = {
    projects: [],
    selectedProjectId: null,
    loading: false,
    error: null,
  };

  const mockProject: Project = {
    id: '1',
    teamId: 't1',
    ownerId: 'u1',
    name: 'Test Project',
    key: 'TP',
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
  };

  it('should return initial state', () => {
    const result = projectsReducer(undefined, { type: '@@init' });
    expect(result.projects).toEqual([]);
  });

  it('should set loading on loadProjects', () => {
    const result = projectsReducer(initialState, ProjectsActions.loadProjects({}));
    expect(result.loading).toBeTruthy();
  });

  it('should load projects', () => {
    const result = projectsReducer(initialState, ProjectsActions.loadProjectsSuccess({ projects: [mockProject] }));
    expect(result.projects.length).toBe(1);
    expect(result.loading).toBeFalsy();
  });

  it('should add project on create success', () => {
    const result = projectsReducer(initialState, ProjectsActions.createProjectSuccess({ project: mockProject }));
    expect(result.projects.length).toBe(1);
  });

  it('should delete project', () => {
    const result = projectsReducer(
      { ...initialState, projects: [mockProject] },
      ProjectsActions.deleteProjectSuccess({ id: '1' }),
    );
    expect(result.projects.length).toBe(0);
  });

  it('should set error on failure', () => {
    const result = projectsReducer(
      { ...initialState, loading: true },
      ProjectsActions.loadProjectsFailure({ error: 'Network error' }),
    );
    expect(result.error).toBe('Network error');
    expect(result.loading).toBeFalsy();
  });
});
