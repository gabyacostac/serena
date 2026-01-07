import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { RoutePaths } from '@shared/constants/routes.constants';
import { AuthService } from '@shared/services/auth.service';

export const authGuard: CanActivateFn = async (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const isAuthenticated = await authService.isAuthenticatedAsync();

  if (!isAuthenticated) {
    router.navigate([RoutePaths.auth + '/' + RoutePaths.login], {
      queryParams: { returnUrl: state.url },
    });
    return false;
  }
  return true;
};
