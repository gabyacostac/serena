import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavbarService } from '@core/services/navbar.service';
import { SessionsList } from '@shared/components/sessions-list/sessions-list';
import { RoutePaths } from '@shared/constants/routes.constants';
import { SessionsService } from '@shared/services/sessions.service';
import { PrimeIcons } from 'primeng/api';
import { CardModule } from 'primeng/card';
import { DataViewModule } from 'primeng/dataview';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { map } from 'rxjs';

@Component({
  selector: 'app-my-sessions',
  imports: [CardModule, DataViewModule, ScrollPanelModule, SessionsList],
  templateUrl: './my-sessions.html',
})
export class MySessions {
  private readonly navbarService = inject(NavbarService);
  private readonly sessionsService = inject(SessionsService);

  readonly mySessions = toSignal(
    this.sessionsService
      .getMySessions()
      .pipe(map((sessions) => sessions.filter((session) => session.is_active))),
    {
      initialValue: [],
    },
  );

  readonly isLoading = computed(() => this.sessionsService.isLoadingRead());

  constructor() {
    this.navbarService.breadcrumbItems.set([
      {
        label: 'Mis Sesiones',
        routerLink: [RoutePaths.library, RoutePaths.sessions, RoutePaths.mySessions],
        styleClass: 'text-teal-800',
        icon: PrimeIcons.BOOKMARK,
      },
    ]);
  }
}
