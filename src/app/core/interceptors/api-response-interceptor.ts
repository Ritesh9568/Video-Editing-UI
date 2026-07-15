// FILE: src/app/core/interceptors/api-response-interceptor.ts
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
      if (event instanceof HttpResponse) {
        const body = event.body as any;

        // Safely check for both PascalCase and camelCase properties
        if (body && typeof body === 'object') {
          const hasData = 'Data' in body || 'data' in body;
          const hasSuccess = 'Success' in body || 'success' in body;

          if (hasData && hasSuccess) {
            const data = body.Data !== undefined ? body.Data : body.data;
            const success = body.Success !== undefined ? body.Success : body.success;
            const message = body.Message !== undefined ? body.Message : body.message;

            if (!success) {
              console.warn('[API Warning]', message);
            }
            return event.clone({ body: data });
          }
        }
      }
      return event;
    })
  );
};