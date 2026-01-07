import { Component, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Moods } from '@shared/constants/moods.constants';
import { SelectButton, SelectButtonPassThroughOptions } from 'primeng/selectbutton';

@Component({
  selector: 'app-mood-selector',
  imports: [SelectButton, FormsModule],
  templateUrl: './mood-selector.html',
  styleUrl: './mood-selector.scss',
})
export class MoodSelector {
  readonly moodSelected = model<number | null>();

  readonly Moods = Moods;

  iconClass(option: { id: number; icon: string }): string {
    const isSelected = this.moodSelected() === option.id;
    const styleClass = isSelected ? 'fa-solid' : 'fa-regular';
    return `${styleClass} ${option.icon}`;
  }

  moodSelectorStyle: SelectButtonPassThroughOptions = {
    pcToggleButton: {
      root: 'rounded-full!',
      content: 'p-0! w-10 h-10',
    },
  };
}
