import { Component, computed, inject, input, output } from '@angular/core';
import { StepsInfo } from '@modules/library/components/steps-info/steps-info';
import { SessionStretch, Stretch } from '@shared/types';
import { Button } from 'primeng/button';
import { DialogService } from 'primeng/dynamicdialog';
import { Tag } from 'primeng/tag';

@Component({
  selector: 'app-stretch-preview',
  imports: [Button, Tag],
  templateUrl: './stretch-preview.html',
})
export class StretchPreview {
  private readonly dialogService = inject(DialogService);

  readonly stretchData = input.required<Stretch | SessionStretch>();
  readonly addStretch = output<number>();

  // Computed getters to normalize both types
  readonly stretch = computed(() => {
    const data = this.stretchData();
    return 'stretch' in data ? data.stretch : data;
  });

  readonly duration = computed(() => {
    const data = this.stretchData();
    return 'duration' in data ? data.duration : null;
  });

  readonly position = computed(() => {
    const data = this.stretchData();
    return 'position' in data ? data.position : null;
  });

  protected showStepsDialog(): void {
    this.dialogService.open(StepsInfo, {
      data: { stretch: this.stretch() },
      header: this.stretch().title,
      contentStyle: { height: '100%' },
      width: 'min(90%, 30rem)',
      closable: true,
      closeOnEscape: true,
      dismissableMask: true,
      draggable: false,
    });
  }

  onAddStretch(): void {
    this.addStretch.emit(this.stretch().id);
  }
}
