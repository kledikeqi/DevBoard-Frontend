import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';

export const PROJECT_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./projects.component').then(m => m.ProjectsComponent) },
  { 
    path: 'new', 
    loadComponent: () => import('./create-project/create-project.component').then(m => m.CreateProjectComponent),
    canActivate: [authGuard]
  },
  { 
    path: ':id', 
    loadComponent: () => import('./project-detail/project-detail.component').then(m => m.ProjectDetailComponent),
    canActivate: [authGuard]
  }
];