import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavbarService } from '@core/services/navbar.service';
import { RoutePaths } from '@shared/constants/routes.constants';
import { AuthService } from '@shared/services/auth.service';
import { PrimeIcons } from 'primeng/api';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
})
export default class Home {
  private readonly navbarService = inject(NavbarService);
  private readonly authService = inject(AuthService);

  protected user = computed(() => this.authService.session()?.user);
  protected homeActions = [
    {
      label: 'Crear sesión',
      icon: PrimeIcons.PLUS,
      bgColor: 'bg-teal-950',
      textColor: 'text-zinc-50',
      routerLink: ['/', RoutePaths.builder],
    },
    {
      label: 'Explorar Biblioteca',
      icon: PrimeIcons.FOLDER,
      bgColor: 'bg-teal-700',
      textColor: 'text-zinc-50',
      routerLink: ['/', RoutePaths.library, RoutePaths.sessions, RoutePaths.public],
    },
    {
      label: 'Sesiones Favoritas',
      icon: PrimeIcons.HEART,
      bgColor: 'bg-zinc-200',
      textColor: 'text-zinc-950',
      routerLink: ['/', RoutePaths.library, RoutePaths.sessions, RoutePaths.favourites],
    },
    {
      label: 'Escribir en el Diario',
      icon: PrimeIcons.PENCIL,
      bgColor: 'bg-zinc-200',
      textColor: 'text-zinc-950',
      routerLink: ['/', RoutePaths.journal],
    },
  ];

  constructor() {
    this.navbarService.breadcrumbItems.set([]);
  }
}
