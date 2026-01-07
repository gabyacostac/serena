import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { Moods } from '@shared/constants/moods.constants';
import { SessionsService } from '@shared/services/sessions.service';
import { JournalEntry } from '@shared/types';
import { Button } from 'primeng/button';
import { Tag } from 'primeng/tag';

@Component({
  selector: 'app-journal-entry',
  imports: [Button, Tag, DatePipe],
  templateUrl: './journal-entry.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JournalEntryCard {
  private readonly sessionsService = inject(SessionsService);

  readonly moods = Moods;

  entry = input.required<JournalEntry>();

  // Output events for parent to handle
  deleteEntry = output<number>();
  deleteEntryText = output<number>();
  openEditDialog = output<JournalEntry>();
  navigateToSession = output<number>();

  getSessionDurationMinutes(): number {
    const session = this.entry().session;
    if (!session) return 0;
    const durationSeconds = this.sessionsService.getSessionDurationInSeconds(session);
    const minutes = Math.floor(durationSeconds / 60);
    return minutes > 0 ? minutes : 1;
  }

  getMoodIcon(moodId: number | null | undefined): string {
    if (!moodId) return '';
    const mood = this.moods.find((m) => m.id === moodId);
    return mood?.icon || '';
  }
}
