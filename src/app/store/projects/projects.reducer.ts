import { createFeature, createReducer, on } from '@ngrx/store';
import { Project } from '../../core/models/project.model';
import { ProjectsActions } from './projects.actions';

export interface ProjectsState {
  projects: Project[];
  selectedProjectId: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: ProjectsState = {
  projects: [],
  selectedProjectId: null,
  loading: false,
  error: null,
};

export const projectsReducer = createReducer(
  initialState,
  on(ProjectsActions.loadProjects, (state) => ({ ...state, loading: true, error: null })),
  on(ProjectsActions.loadProjectsSuccess, (state, { projects }) => ({
    ...state, projects, loading: false,
  })),
  on(ProjectsActions.loadProjectsFailure, (state, { error }) => ({
    ...state, loading: false, error,
  })),
  on(ProjectsActions.createProject, (state) => ({ ...state, loading: true })),
  on(ProjectsActions.createProjectSuccess, (state, { project }) => ({
    ...state, projects: [project, ...state.projects], loading: false,
  })),
  on(ProjectsActions.createProjectFailure, (state, { error }) => ({
    ...state, loading: false, error,
  })),
  on(ProjectsActions.deleteProjectSuccess, (state, { id }) => ({
    ...state, projects: state.projects.filter((p) => p.id !== id),
  })),
  on(ProjectsActions.selectProject, (state, { id }) => ({
    ...state, selectedProjectId: id,
  })),
);

export const projectsFeature = createFeature({
  name: 'projects',
  reducer: projectsReducer,
});

export const {
  selectProjects,
  selectSelectedProjectId,
  selectLoading: selectProjectsLoading,
  selectError: selectProjectsError,
} = projectsFeature;
