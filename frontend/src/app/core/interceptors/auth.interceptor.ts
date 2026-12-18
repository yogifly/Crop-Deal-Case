import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const toastService = inject(ToastService);
  const token = authService.getToken();

  let modifiedReq = req;
  if (token) {
    modifiedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(modifiedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('/login') && !req.url.includes('/register')) {
        toastService.error('Session expired or unauthorized. Please log in again.');
        authService.logout();
      } else if (error.status === 403) {
        toastService.error('Access forbidden: You do not have permission for this action.');
      } else if (error.status === 0) {
        toastService.error('Cannot connect to backend server. Please verify API Gateway is running.');
      }
      return throwError(() => error);
    })
  );
};

