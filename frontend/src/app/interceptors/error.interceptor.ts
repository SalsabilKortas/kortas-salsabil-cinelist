import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const notifications = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const isLoginRequest = req.url.endsWith('/auth/login');

      if (error.status === 0) {
        notifications.show('Cannot reach the server. Please try again later.');
      } else if (error.status === 401 && !isLoginRequest) {
        notifications.show('Please log in to continue.');
        auth.logout();
      } else if (error.status === 403) {
        notifications.show('You do not have permission to do this.');
      } else if (error.status >= 500) {
        notifications.show('Something went wrong on the server.');
      }

      return throwError(() => error);
    })
  );
};