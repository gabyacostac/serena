import { Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { NavbarService } from '@core/services/navbar.service';
import { RoutePaths } from '@shared/constants/routes.constants';
import { StretchesService } from '@shared/services/stretches.service';
import { Stretch, StretchStep } from '@shared/types';
import { Badge } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { Skeleton } from 'primeng/skeleton';

@Component({
  selector: 'app-stretch-detail',
  imports: [CardModule, ButtonModule, Badge, Skeleton],
  templateUrl: './stretch-detail.html',
})
export class StretchDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly navbarService = inject(NavbarService);
  private readonly stretchesService = inject(StretchesService);

  private readonly stretchId: number = Number(this.route.snapshot.paramMap.get('id'));

  readonly stretch = toSignal(this.stretchesService.getStretchById(this.stretchId), {
    initialValue: {} as Stretch,
  });

  readonly steps = toSignal(this.stretchesService.getStretchStepsById(this.stretchId), {
    initialValue: [] as StretchStep[],
  });

  constructor() {
    effect(() => {
      this.navbarService.breadcrumbItems.set([
        {
          label: 'Biblioteca',
        routerLink: [RoutePaths.library, RoutePaths.sessions, RoutePaths.public],
        },
        {
          label: 'Estiramientos',
          routerLink: [RoutePaths.library, RoutePaths.stretches],
        },
        {
          label: this.stretch().title,
          styleClass: 'text-teal-800',
        },
      ]);
    });
  }
}
