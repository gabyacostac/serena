import { Component, inject, OnInit, signal } from '@angular/core';
import { Badge } from 'primeng/badge';
import { DynamicDialogConfig, DynamicDialogModule, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Skeleton } from 'primeng/skeleton';
import { StretchesService } from 'src/app/shared/services/stretches.service';
import { Stretch, StretchStep } from 'src/app/shared/types';

@Component({
  selector: 'app-steps-info',
  imports: [DynamicDialogModule, Skeleton, Badge],
  templateUrl: './steps-info.html',
})
export class StepsInfo implements OnInit {
  protected readonly dynamicDialogRef = inject(DynamicDialogRef);
  private readonly dynamicDialogConfig = inject(DynamicDialogConfig);
  private readonly stretchesService = inject(StretchesService);

  stretch = signal<Stretch>(this.dynamicDialogConfig.data.stretch);
  stretchSteps = signal<StretchStep[]>([]);

  ngOnInit(): void {
    if (this.stretch()) {
      this.stretchesService
        .getStretchStepsById(this.stretch().id)
        .subscribe((steps) =>
          this.stretchSteps.set(steps.sort((a, b) => a.step_order - b.step_order))
        );
    }
  }
}
