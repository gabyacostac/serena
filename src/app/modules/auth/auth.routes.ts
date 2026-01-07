import { Routes } from '@angular/router';
import { RoutePaths } from '@shared/constants/routes.constants';

export const routes: Routes = [
  {
    path: RoutePaths.login,
    loadComponent: () => import('./login/login'),
  },
  {
    path: RoutePaths.register,
    loadComponent: () => import('./register/register'),
  },
];
