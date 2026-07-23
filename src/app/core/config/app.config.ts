import { ApplicationConfig, isDevMode } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { routes } from '../../app.routes';
import { httpInterceptor } from '../interceptors/http.interceptor';
import { reducers } from '../../store/app.state';
import { AuthEffects } from '../../store/auth/auth.effects';
import { ProjectsEffects } from '../../store/projects/projects.effects';
import { TasksEffects } from '../../store/tasks/tasks.effects';
import { TeamsEffects } from '../../store/teams/teams.effects';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([httpInterceptor])),
    provideAnimationsAsync(),
    provideStore(reducers),
    provideEffects([AuthEffects, ProjectsEffects, TasksEffects, TeamsEffects]),
    provideStoreDevtools({
      maxAge: 25,
      logOnly: !isDevMode(),
      autoPause: true,
    }),
  ],
};
