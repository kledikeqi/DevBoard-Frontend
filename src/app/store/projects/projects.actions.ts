import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Project } from '../../core/models/project.model';

export const ProjectsActions = createActionGroup({
  source: 'Projects',
  events: {
    'Load Projects': props<{ teamId?: string }>(),
    'Load Projects Success': props<{ projects: Project[] }>(),
    'Load Projects Failure': props<{ error: string }>(),
    'Create Project': props<{ teamId: string; name: string; key: string; description?: string }>(),
    'Create Project Success': props<{ project: Project }>(),
    'Create Project Failure': props<{ error: string }>(),
    'Delete Project': props<{ id: string }>(),
    'Delete Project Success': props<{ id: string }>(),
    'Delete Project Failure': props<{ error: string }>(),
    'Select Project': props<{ id: string | null }>(),
  },
});
