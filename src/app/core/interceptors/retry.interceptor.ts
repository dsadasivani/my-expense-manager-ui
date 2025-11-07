// src/app/core/interceptors/retry.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { retryWhen, scan, delay } from 'rxjs/operators';

export const retryInterceptor: HttpInterceptorFn = (req, next) => {
  const isIdempotent = req.method === 'GET';
  return next(req).pipe(
    isIdempotent
      ? retryWhen((errors) =>
          errors.pipe(
            scan((acc, e) => {
              if (acc >= 3) throw e;
              return acc + 1;
            }, 0),
            delay(300)
          )
        )
      : (src) => src
  );
};
