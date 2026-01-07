import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavbarService } from '@core/services/navbar.service';
import { Filters } from '@shared/components/filters/filters';
import { SessionsList } from '@shared/components/sessions-list/sessions-list';
import { RoutePaths } from '@shared/constants/routes.constants';
import { SessionsService } from '@shared/services/sessions.service';
import { TagService } from '@shared/services/tag.service';
import { PrimeIcons } from 'primeng/api';
import { MultiSelectModule } from 'primeng/multiselect';

@Component({
  selector: 'app-public-sessions',
  imports: [SessionsList, MultiSelectModule, Filters],
  templateUrl: './public-sessions.html',
})
export class PublicSessions {
  private readonly navbarService = inject(NavbarService);
  private readonly sessionsService = inject(SessionsService);
  private readonly tagService = inject(TagService);

  readonly publicSessions = toSignal(this.sessionsService.getPublicSessions(), {
    initialValue: [],
  });

  protected readonly selectedTagIds = signal<number[]>([]);

  protected readonly tagOptions = toSignal(this.tagService.getTags(), { initialValue: [] });

  protected readonly filteredPublicSessions = computed(() => {
    const selected = this.selectedTagIds();
    const list = this.publicSessions();

    if (selected.length === 0) return list;

    return list.filter((s) => s.tagIds?.some((id) => selected.includes(id)));
  });

  protected readonly isLoading = computed(() => this.sessionsService.isLoadingRead());

  constructor() {
    this.navbarService.breadcrumbItems.set([
      {
        label: 'Biblioteca',
        routerLink: [RoutePaths.library, RoutePaths.sessions, RoutePaths.public],
        styleClass: 'text-teal-800',
        icon: PrimeIcons.GLOBE,
      },
    ]);
  }
}
