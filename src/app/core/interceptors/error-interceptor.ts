import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { NotifierService } from '../services/notifier';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notify = inject(NotifierService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      let msg = 'Unexpected error';
      const api = (err.error || {}) as { message?: string; details?: string[] };

      if (err.status === 0) msg = 'Network error. Is the backend running?';
      else if (err.status === 400) msg = api.details?.[0] || api.message || 'Validation error';
      else if (err.status === 401) msg = 'Session expired. Please login.';
      else if (err.status === 403) msg = 'Not allowed to perform this action';
      else if (err.status === 404) msg = api.message || 'Resource not found';
      else if (err.status === 409) msg = api.message || 'Conflict (possibly duplicate data)';
      else if (err.status >= 500) msg = 'Server error. Please try again later';

      try {
        notify.open(msg);
      } catch {}

      return throwError(() => err);
    })
  );
};
