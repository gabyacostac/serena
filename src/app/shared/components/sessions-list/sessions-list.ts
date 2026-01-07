import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { RoutePaths } from '@shared/constants/routes.constants';
import { AuthService } from '@shared/services/auth.service';
import { Session } from '@shared/types/session.type';
import { Badge } from 'primeng/badge';
import { CardModule } from 'primeng/card';
import { DataViewModule } from 'primeng/dataview';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { Skeleton } from 'primeng/skeleton';

@Component({
  selector: 'app-sessions-list',
  imports: [CardModule, DataViewModule, ScrollPanelModule, Skeleton, Badge],
  templateUrl: './sessions-list.html',
})
export class SessionsList {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected user = computed(() => this.authService.session()?.user);

  readonly sessions = input.required<Session[]>();
  readonly isLoading = input.required<boolean>();

  goToDetail(session: Session) {
    const currentUrl = this.router.url;
    this.router.navigate(
      [RoutePaths.library, RoutePaths.sessions, session.id],
      { queryParams: { returnPath: currentUrl } }
    );
  }
}
