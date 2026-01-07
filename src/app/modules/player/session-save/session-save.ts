import { Component, computed, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MoodSelector } from '@shared/components/mood-selector/mood-selector';
import { AuthService } from '@shared/services/auth.service';
import { JournalEntryService } from '@shared/services/journal-entry.service';
import { JournalEntry, Session } from '@shared/types';
import { ButtonModule } from 'primeng/button';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';

@Component({
  selector: 'app-session-save',
  imports: [TagModule, ButtonModule, TextareaModule, ReactiveFormsModule, MoodSelector],
  templateUrl: './session-save.html',
})
export class SessionSave {
  private readonly dialogRef = inject(DynamicDialogRef);
  private readonly dialogConfig = inject(DynamicDialogConfig);
  private readonly journalEntryService = inject(JournalEntryService);
  private readonly authService = inject(AuthService);

  protected isLoggedIn = computed(() => this.authService.isLoggedIn());

  protected session = signal<Session>({});
  protected sessionTotalTime = signal(0);
  protected moodSelected = null;

  protected formattedSessionTime = computed(() => {
    return this.formatSessionTime(this.sessionTotalTime());
  });

  constructor() {
    this.session.set(this.dialogConfig.data?.session ?? {});
    this.sessionTotalTime.set(this.dialogConfig.data?.sessionTotalTime ?? 0);
  }

  protected goToHome() {
    this.dialogRef.close({ action: 'home' });
  }

  protected goToJournal() {
    this.addJournalEntry();
    this.dialogRef.close({ action: 'journal' });
  }

  private formatSessionTime(totalSeconds: number): number {
    const minutes = Math.floor(totalSeconds / 60);
    return minutes > 0 ? minutes : 1;
  }

  private addJournalEntry(text?: string | null) {
    const newJournalEntry: JournalEntry = {
      session_id: this.session().id ?? null,
      session_snapshot: this.session() as JSON,
      prompt: null,
      text: text ?? null,
      mood: this.moodSelected,
    };

    this.journalEntryService.createJournalEntry(newJournalEntry).subscribe();
  }
}
