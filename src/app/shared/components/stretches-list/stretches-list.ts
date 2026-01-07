import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { RoutePaths } from '@shared/constants/routes.constants';
import { Stretch } from '@shared/types';
import { CardModule } from 'primeng/card';
import { DataViewModule } from 'primeng/dataview';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { Skeleton } from 'primeng/skeleton';

@Component({
  selector: 'app-stretches-list',
  imports: [CardModule, DataViewModule, ScrollPanelModule, Skeleton],
  templateUrl: './stretches-list.html',
})
export class StretchesList {
  private readonly router = inject(Router);

  readonly stretches = input.required<Stretch[]>();
  readonly isLoading = input.required<boolean>();

  goToDetail(stretch: Stretch) {
    this.router.navigate([RoutePaths.library, RoutePaths.stretches, stretch.id]);
  }
}
