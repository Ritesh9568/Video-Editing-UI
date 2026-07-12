// ============================================================
// FILE: src/app/core/interceptors/auth.interceptor.ts
// PURPOSE: Attach JWT Bearer token to every outgoing HTTP request.
//          Works alongside api-response.interceptor.ts.
// REGISTER: In app.config.ts → provideHttpClient(withInterceptors([authInterceptor, apiResponseInterceptor]))
//           Order matters: auth runs first so token is attached before the call goes out.
// ============================================================

import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  if (token) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(authReq);
  }

  return next(req);
};