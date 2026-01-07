import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';
import { RoutePaths } from './shared/constants/routes.constants';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: RoutePaths.home,
  },
  {
    path: RoutePaths.home,
    loadComponent: () => import('./modules/home/home'),
  },
  {
    path: RoutePaths.library,
    loadChildren: () => import('./modules/library/library.routes').then((module) => module.routes),
  },
  {
    path: RoutePaths.journal,
    loadComponent: () => import('./modules/journal/journal'),
    canActivate: [authGuard],
  },
  {
    path: RoutePaths.profile,
    loadComponent: () => import('./modules/profile/profile'),
    canActivate: [authGuard],
  },
  {
    path: RoutePaths.auth,
    loadChildren: () => import('./modules/auth/auth.routes').then((module) => module.routes),
  },
  {
    path: RoutePaths.builder,
    loadComponent: () => import('./modules/builder/builder').then((m) => m.Builder),
    canActivate: [authGuard],
  },
  {
    path: RoutePaths.builder + '/:id',
    loadComponent: () => import('./modules/builder/builder').then((m) => m.Builder),
    canActivate: [authGuard],
  },
  {
    path: RoutePaths.player + '/:id',
    loadComponent: () => import('./modules/player/player').then((m) => m.Player),
  },
];
