import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';
import { RoutePaths } from '@shared/constants/routes.constants';

export const routes: Routes = [
  {
    path: '',
    redirectTo: RoutePaths.sessions,
    pathMatch: 'full',
  },
  {
    path: RoutePaths.sessions,
    loadChildren: () => [
      {
        path: RoutePaths.public,
        loadComponent: () =>
          import('./components/public-sessions/public-sessions').then((m) => m.PublicSessions),
      },
      {
        path: RoutePaths.mySessions,
        loadComponent: () =>
          import('./components/my-sessions/my-sessions').then((m) => m.MySessions),
        canActivate: [authGuard],
      },
      {
        path: RoutePaths.favourites,
        loadComponent: () =>
          import('./components/sessions-favourites/sessions-favourites').then(
            (m) => m.SessionsFavourites,
          ),
        canActivate: [authGuard],
      },
    ],
  },
  {
    path: RoutePaths.sessions + '/:id',
    loadComponent: () =>
      import('./components/session-detail/session-detail').then((m) => m.SessionDetail),
  },
  {
    path: RoutePaths.stretches,
    loadComponent: () =>
      import('./components/public-stretches/public-stretches').then((m) => m.PublicStretches),
  },
  {
    path: RoutePaths.stretches + '/:id',
    loadComponent: () =>
      import('./components/stretch-detail/stretch-detail').then((m) => m.StretchDetail),
  },
];
