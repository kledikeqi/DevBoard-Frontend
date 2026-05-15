import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);

  const token = auth.getToken();
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const isAuthRequest = req.url.includes('/auth/login') || req.url.includes('/auth/register');
      if (error.status === 401) {
        if (!isAuthRequest) {
          auth.logout();
          router.navigate(['/auth/login']);
          toast.error('Session expired. Please login again.');
        }
      } else if (error.status === 403) {
        toast.error('You do not have permission to perform this action.');
      } else if (error.status >= 500) {
        toast.error('Server error. Please try again later.');
      } else if (error.error?.message) {
        toast.error(error.error.message);
      }
      return throwError(() => error);
    })
  );
};
