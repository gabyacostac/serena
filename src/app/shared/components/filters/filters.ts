import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Tag } from '@shared/types';
import { SelectButton, SelectButtonPassThrough } from 'primeng/selectbutton';

@Component({
  selector: 'app-filters',
  imports: [FormsModule, SelectButton],
  templateUrl: './filters.html',
})
export class Filters {
  filterOptions = input<Tag[]>([]);
  selectedFilterIds = input<number[]>([]);
  selectedTagIdsChange = output<number[]>();

  protected readonly filtersPt: SelectButtonPassThrough = {
    root: 'gap-2',

    pcToggleButton: {
      content: {
        class: 'px-2! text-sm shrink-0',
      },
      label: {
        class: 'whitespace-nowrap',
      },
    },
  };

  protected onTagSelectionChange(ids: number[]): void {
    this.selectedTagIdsChange.emit(ids);
  }
}
