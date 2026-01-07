import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavbarService } from '@core/services/navbar.service';
import { Filters } from '@shared/components/filters/filters';
import { StretchesList } from '@shared/components/stretches-list/stretches-list';
import { RoutePaths } from '@shared/constants/routes.constants';
import { CategoryService } from '@shared/services/category.service';
import { StretchesService } from '@shared/services/stretches.service';
import { PrimeIcons } from 'primeng/api';

@Component({
  selector: 'app-public-stretches',
  imports: [Filters, StretchesList],
  templateUrl: './public-stretches.html',
})
export class PublicStretches {
  private readonly categoryService = inject(CategoryService);
  private readonly stretchesService = inject(StretchesService);
  private readonly navbarService = inject(NavbarService);

  readonly publicStretches = toSignal(this.stretchesService.getStretches(), {
    initialValue: [],
  });

  protected readonly selectedCategoryIds = signal<number[]>([]);

  protected readonly categoryOptions = toSignal(this.categoryService.getCategories(), {
    initialValue: [],
  });

  protected readonly filteredPublicStretches = computed(() => {
    const selected = this.selectedCategoryIds();
    const list = this.publicStretches();

    if (selected.length === 0) return list;

    return list.filter((s) => s.categoryIds?.some((id) => selected.includes(id)));
  });

  protected readonly isLoading = computed(() => this.stretchesService.isLoadingRead());

  constructor() {
    this.navbarService.breadcrumbItems.set([
      {
        label: 'Estiramientos',
        routerLink: [RoutePaths.library, RoutePaths.stretches],
        styleClass: 'text-teal-800',
        icon: PrimeIcons.SPARKLES,
      },
    ]);
  }
}
