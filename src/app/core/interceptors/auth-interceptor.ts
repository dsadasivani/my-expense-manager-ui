// src/app/core/interceptors/auth.interceptor.ts
import { HttpInterceptorFn, HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth';
import { NotifierService } from '../services/notifier';
import { BehaviorSubject, catchError, filter, finalize, switchMap, take, throwError } from 'rxjs';

let refreshing = false;
const tokenSubject = new BehaviorSubject<string | null>(null);

function addToken(req: HttpRequest<any>, token: string | null) {
  return token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const notify = inject(NotifierService);
  return next(addToken(req, auth.token)).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status !== 401) return throwError(() => err);

      if (!auth.refreshToken) return throwError(() => err);

      if (!refreshing) {
        refreshing = true;
        tokenSubject.next(null);
        return auth.refresh().pipe(
          switchMap((res) => {
            auth.setToken(res.token, res.refreshToken);
            tokenSubject.next(res.token);
            return next(addToken(req, res.token));
          }),
          catchError((e) => {
            auth.clearToken();
            notify.open('Session expired. Please login.');
            return throwError(() => e);
          }),
          finalize(() => (refreshing = false))
        );
      } else {
        // wait for refresh to complete
        return tokenSubject.pipe(
          filter((t) => t !== null),
          take(1),
          switchMap((t) => next(addToken(req, t)))
        );
      }
    })
  );
};
