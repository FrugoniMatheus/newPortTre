import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  const sessaoValida = await authService.validateSession();

  if (!sessaoValida) {
    await authService.logout();
    return router.createUrlTree(['/login']);
  }

  return true;
};
