import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const roleGuard = (allowed: string[]): CanActivateFn => {
  return (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const role = authService.role();

    if (!allowed.includes(role)) {
      router.navigate(['/dashboard']);
      return false;
    }
    return true;
  };
};
