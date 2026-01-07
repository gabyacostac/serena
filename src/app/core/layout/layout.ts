import { Location } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { NavbarService } from '@core/services/navbar.service';
import { RoutePaths } from '@shared/constants/routes.constants';
import { AuthService } from '@shared/services/auth.service';
import { ResponsiveService } from '@shared/services/responsive-service';
import { ConfirmationService, MenuItem, MessageService, PrimeIcons } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';
import { MenuModule } from 'primeng/menu';
import { SelectButtonChangeEvent } from 'primeng/selectbutton';
import { filter, map, startWith } from 'rxjs';

@Component({
  selector: 'app-layout',
  imports: [
    BreadcrumbModule,
    ButtonModule,
    MenuModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    DrawerModule,
  ],
  templateUrl: './layout.html',
})
export class Layout {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);

  private readonly authService = inject(AuthService);
  private readonly navbarService = inject(NavbarService);
  private readonly responsiveService = inject(ResponsiveService);

  private location = inject(Location);

  protected readonly isMobile = this.responsiveService.isMobile;
  protected readonly isTablet = this.responsiveService.isTablet;
  sectionTitle = computed(() => {
    const items = this.breadcrumbItems();
    if (items.length > 0) {
      // Use the last breadcrumb item (which is the session title on detail routes)
      return items[items.length - 1].label;
    }
    // Fallback for non-detail routes
    return this.navbarService.getPathLabel(this.router.url) ?? '';
  });
  protected readonly breadcrumbItems = this.navbarService.breadcrumbItems;
  protected readonly isMenuCollapsed = this.navbarService.isMenuCollapsed;
  protected readonly isDrawerOpen = this.navbarService.isDrawerOpen;
  protected readonly RoutePaths = RoutePaths;

  protected home: MenuItem | undefined = {
    icon: PrimeIcons.HOME,
    routerLink: RoutePaths.home,
    styleClass: 'text-zinc-500',
  };

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  protected readonly isSoundEnabled = toSignal(
    this.route.queryParamMap.pipe(map((p) => p.get('sound') !== '0')),
    { initialValue: true },
  );

  protected readonly isLibraryRoute = computed(() => {
    const url = this.currentUrl();
    return url.startsWith(`/${RoutePaths.library}`);
  });

  protected readonly isDetailRoute = computed(() => {
    const url = this.currentUrl();
    return /\/\d+$/.test(url);
  });

  protected readonly isPlayerRoute = computed(() => {
    const url = this.currentUrl();
    return url.startsWith(`/${RoutePaths.player}`);
  });

  protected readonly menuItems = computed<MenuItem[]>(() => {
    const isLoggedIn = this.authService.isLoggedIn();
    const collapsed = this.isMenuCollapsed();

    return [
      {
        items: [
          {
            label: collapsed ? undefined : 'Inicio',
            tooltipOptions: { tooltipLabel: collapsed ? 'Inicio' : undefined },
            icon: PrimeIcons.HOME,
            routerLink: [RoutePaths.home],
          },
          {
            label: collapsed ? undefined : 'Biblioteca',
            tooltipOptions: { tooltipLabel: collapsed ? 'Biblioteca' : undefined },
            icon: PrimeIcons.GLOBE,
            routerLink: [RoutePaths.library, RoutePaths.sessions, RoutePaths.public],
          },
          {
            label: collapsed ? undefined : 'Mis Sesiones',
            tooltipOptions: { tooltipLabel: collapsed ? 'Mis Sesiones' : undefined },
            icon: PrimeIcons.BOOKMARK,
            routerLink: [RoutePaths.library, RoutePaths.sessions, RoutePaths.mySessions],
            visible: isLoggedIn,
          },
          {
            label: collapsed ? undefined : 'Favoritos',
            tooltipOptions: { tooltipLabel: collapsed ? 'Favoritos' : undefined },
            icon: PrimeIcons.HEART,
            routerLink: [RoutePaths.library, RoutePaths.sessions, RoutePaths.favourites],
            visible: isLoggedIn,
          },
          {
            label: collapsed ? undefined : 'Estiramientos',
            tooltipOptions: { tooltipLabel: collapsed ? 'Estiramientos' : undefined },
            icon: PrimeIcons.SPARKLES,
            routerLink: [RoutePaths.library, RoutePaths.stretches],
          },
          {
            label: collapsed ? undefined : 'Diario',
            tooltipOptions: { tooltipLabel: collapsed ? 'Diario' : undefined },
            icon: PrimeIcons.BOOK,
            routerLink: [RoutePaths.journal],
            visible: isLoggedIn,
          },
        ],
      },
    ];
  });

  protected readonly userMenuItems = computed<MenuItem[]>(() => {
    const isLoggedIn = this.authService.isLoggedIn();
    const collapsed = this.isMenuCollapsed();

    return [
      {
        label: collapsed ? undefined : 'Perfil',
        tooltipOptions: { tooltipLabel: collapsed ? 'Perfil' : undefined },
        icon: PrimeIcons.USER,
        visible: isLoggedIn,
        routerLink: [RoutePaths.profile],
      },
      {
        label: collapsed ? undefined : 'Iniciar Sesión',
        tooltipOptions: { tooltipLabel: collapsed ? 'Iniciar Sesión' : undefined },
        icon: PrimeIcons.SIGN_IN,
        visible: !isLoggedIn,
        routerLink: [RoutePaths.auth, RoutePaths.login],
      },
      {
        label: collapsed ? undefined : 'Cerrar Sesión',
        tooltipOptions: { tooltipLabel: collapsed ? 'Cerrar Sesión' : undefined },
        icon: PrimeIcons.SIGN_OUT,
        visible: isLoggedIn,
        command: () => this.authService.confirmSignOut(event!),
      },
    ];
  });
  protected readonly drawerUserMenuItems = computed<MenuItem[]>(() => {
    const isLoggedIn = this.authService.isLoggedIn();

    return [
      {
        label: 'Perfil',
        icon: PrimeIcons.USER,
        visible: isLoggedIn,
        routerLink: [RoutePaths.profile],
      },
      {
        label: 'Iniciar Sesión',
        icon: PrimeIcons.SIGN_IN,
        visible: !isLoggedIn,
        routerLink: [RoutePaths.auth, RoutePaths.login],
      },
      {
        label: 'Cerrar Sesión',
        icon: PrimeIcons.SIGN_OUT,
        visible: isLoggedIn,
        logOutButton: true,
      },
    ];
  });

  protected readonly drawerMenuItems = computed<MenuItem[]>(() => {
    const isLoggedIn = this.authService.isLoggedIn();

    return [
      {
        label: 'Inicio',
        icon: PrimeIcons.HOME,
        routerLink: [RoutePaths.home],
        visible: true,
      },
      {
        label: 'Biblioteca',
        icon: PrimeIcons.GLOBE,
        routerLink: [RoutePaths.library, RoutePaths.sessions, RoutePaths.public],
        visible: true,
      },
      {
        label: 'Mis Sesiones',
        icon: PrimeIcons.BOOKMARK,
        routerLink: [RoutePaths.library, RoutePaths.sessions, RoutePaths.mySessions],
        visible: isLoggedIn,
      },
      {
        label: 'Favoritos',
        icon: PrimeIcons.HEART,
        routerLink: [RoutePaths.library, RoutePaths.sessions, RoutePaths.favourites],
        visible: isLoggedIn,
      },
      {
        label: 'Estiramientos',
        icon: PrimeIcons.SPARKLES,
        routerLink: [RoutePaths.library, RoutePaths.stretches],
        visible: true,
      },
      {
        label: 'Diario',
        icon: PrimeIcons.BOOK,
        routerLink: [RoutePaths.journal],
        visible: isLoggedIn,
      },
    ];
  });

  protected logout(event: Event): void {
    this.authService.confirmSignOut(event);
    this.toggleDrawerOpen();
  }

  protected toggleMenuCollapsed() {
    this.navbarService.toggleMenuCollapsed();
  }

  protected toggleDrawerOpen() {
    this.navbarService.toggleDrawerOpen();
  }

  protected navigateToOption(event: SelectButtonChangeEvent) {
    this.router.navigate([RoutePaths.library, event.value]);
  }

  protected goBack(): void {
    this.location.back();
  }

  protected toggleSound(): void {
    const next = this.isSoundEnabled() ? '0' : '1';

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { sound: next },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected confirmCancelPlayer(event: Event) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      header: 'Confirmar cancelar reproductor',
      message: '¿Seguro que desea cancelar la reproducción de la sesión?',
      closable: true,
      closeOnEscape: true,
      icon: 'pi pi-exclamation-circle',
      rejectButtonProps: {
        label: 'Continuar',

        severity: 'secondary',
        outlined: true,
      },

      acceptButtonProps: {
        label: 'Cerrar',
      },
      accept: () => {
        this.cancelPlayer();
        this.messageService.add({
          severity: 'info',
          summary: 'Sesión descartada',
          detail: 'Se ha descartado la sesión',
          life: 3000,
        });
      },
    });
  }

  private cancelPlayer() {
    this.router.navigate([RoutePaths.home]);
  }
}
