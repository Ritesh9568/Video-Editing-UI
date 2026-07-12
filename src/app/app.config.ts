// ============================================================
// FILE: src/app/app.config.ts
// PURPOSE: Register interceptors in the correct order.
//          authInterceptor must run BEFORE apiResponseInterceptor.
// ============================================================

import { ApplicationConfig } from '@angular/core';
import {
  provideRouter,
  withComponentInputBinding
} from '@angular/router';
import {
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { apiResponseInterceptor } from './core/interceptors/api-response-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(
      withInterceptors([
        authInterceptor,          // 1. Attach token
        apiResponseInterceptor    // 2. Unwrap ApiResponse<T>
      ])
    )
  ]
};