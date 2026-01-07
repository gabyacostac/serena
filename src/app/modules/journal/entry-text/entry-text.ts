import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { JournalEntryService } from '@shared/services/journal-entry.service';
import { JournalEntry } from '@shared/types';
import { ButtonModule } from 'primeng/button';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { TextareaModule } from 'primeng/textarea';

@Component({
  selector: 'app-entry-text',

  imports: [ReactiveFormsModule, ButtonModule, TextareaModule],
  templateUrl: './entry-text.html',
})
export class EntryText {
  private readonly config = inject(DynamicDialogConfig);
  private readonly ref = inject(DynamicDialogRef);
  private readonly journalEntryService = inject(JournalEntryService);
  private readonly formBuilder = inject(FormBuilder);

  protected entry: JournalEntry = this.config.data.entry;
  protected isLoading = false;

  protected form = this.formBuilder.group({
    text: [this.entry.text ?? '', [Validators.required, Validators.minLength(1)]],
  });

  protected save(): void {
    if (this.form.invalid) return;

    this.isLoading = true;
    const text = this.form.get('text')?.value ?? '';

    if (!this.entry.id) {
      this.isLoading = false;
      return;
    }

    this.journalEntryService.updateJournalEntryText(this.entry.id, text).subscribe({
      next: (updatedEntry) => {
        this.isLoading = false;
        this.ref.close(updatedEntry);
      },
      error: (error) => {
        console.error('Error updating journal entry:', error);
        this.isLoading = false;
      },
    });
  }

  protected cancel(): void {
    this.ref.close();
  }
}
