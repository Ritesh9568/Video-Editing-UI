// ============================================================
// FILE: src/app/core/interceptors/api-response.interceptor.ts
// PURPOSE: Unwrap ApiResponse<T> { success, message, data }
//          from every backend response automatically.
// REGISTER: In app.config.ts → provideHttpClient(withInterceptors([apiResponseInterceptor]))
// ============================================================

import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { map } from 'rxjs/operators';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const apiResponseInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    map(event => {
      // Only process completed HTTP responses (not progress events)
      if (event instanceof HttpResponse) {
        const body = event.body as ApiResponse<unknown>;

        // If the backend wrapped the payload, unwrap it
        if (body && typeof body === 'object' && 'data' in body && 'success' in body) {
          if (!body.success) {
            // Optionally log or bubble the backend message
            console.warn('[API]', body.message);
          }
          return event.clone({ body: body.data });
        }
      }
      return event;
    })
  );
};