import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavbarService } from '@core/services/navbar.service';
import { SessionsList } from '@shared/components/sessions-list/sessions-list';
import { RoutePaths } from '@shared/constants/routes.constants';
import { SessionsFavouritesService } from '@shared/services/sessions-favourites.service';
import { PrimeIcons } from 'primeng/api';
import { CardModule } from 'primeng/card';
import { DataViewModule } from 'primeng/dataview';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { map } from 'rxjs';

@Component({
  selector: 'app-sessions-favourites',
  imports: [CardModule, DataViewModule, ScrollPanelModule, SessionsList],
  templateUrl: './sessions-favourites.html',
})
export class SessionsFavourites {
  private readonly navbarService = inject(NavbarService);
  private readonly sessionsService = inject(SessionsFavouritesService);

  readonly sessionsFavourites = toSignal(
    this.sessionsService
      .getSessionsFavourites()
      .pipe(map((sessions) => sessions.filter((session) => session.is_active))),
    {
      initialValue: [],
    },
  );

  readonly isLoading = computed(() => this.sessionsService.isLoadingRead());

  constructor() {
    this.navbarService.breadcrumbItems.set([
      {
        label: 'Favoritos',
        routerLink: [RoutePaths.library, RoutePaths.sessions, RoutePaths.favourites],
        styleClass: 'text-teal-800',
        icon: PrimeIcons.HEART,
      },
    ]);
  }
}
