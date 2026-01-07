import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NavbarService } from '@core/services/navbar.service';
import { JournalEntryCard } from '@shared/components/journal-entry/journal-entry';
import { RoutePaths } from '@shared/constants/routes.constants';
import { JournalEntryService } from '@shared/services/journal-entry.service';
import { ResponsiveService } from '@shared/services/responsive-service';
import { SessionsService } from '@shared/services/sessions.service';
import { JournalEntry } from '@shared/types';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Chip } from 'primeng/chip';
import { DatePicker } from 'primeng/datepicker';
import { DialogService } from 'primeng/dynamicdialog';
import { ScrollPanel } from 'primeng/scrollpanel';
import { TagModule } from 'primeng/tag';
import { EntryText } from './entry-text/entry-text';

@Component({
  selector: 'app-journal',
  imports: [DatePicker, DatePipe, TagModule, ScrollPanel, Chip, FormsModule, JournalEntryCard],
  templateUrl: './journal.html',
})
export default class Journal {
  private readonly navbarService = inject(NavbarService);
  private readonly journalEntryService = inject(JournalEntryService);
  private readonly sessionsService = inject(SessionsService);
  private readonly dialogService = inject(DialogService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);
  private readonly responsiveService = inject(ResponsiveService);
  private readonly router = inject(Router);

  protected readonly isMobile = this.responsiveService.isMobile;
  protected readonly isTablet = this.responsiveService.isTablet;

  protected allJournalEntries = signal<JournalEntry[]>([]);
  protected selectedDateEntries = signal<JournalEntry[]>([]);
  protected selectedDate = signal<Date | null>(null);
  protected isLoading = signal<boolean>(false);

  readonly highlightedDates = computed(() =>
    this.allJournalEntries()
      .map((entry) => entry.created_at)
      .filter((d): d is string => !!d)
      .map((d) => new Date(d)),
  );

  readonly displayedEntries = computed(() => {
    const date = this.selectedDate();
    return date ? this.selectedDateEntries() : this.allJournalEntries();
  });

  constructor() {
    this.navbarService.breadcrumbItems.set([
      {
        label: 'Diario',
        routerLink: RoutePaths.journal,
        styleClass: 'text-teal-800',
      },
    ]);

    this.loadAllEntries();
    this.loadEntriesForDate(new Date());
  }

  protected onSelectedDateChange(date: Date | null): void {
    this.selectedDate.set(date);

    if (!date) {
      this.selectedDateEntries.set([]);
      return;
    }

    this.loadEntriesForDate(date);
  }

  protected clearSelectedDate(): void {
    this.onSelectedDateChange(null);
  }

  protected isHighlighted(date: { day: number; month: number; year: number }): boolean {
    return this.highlightedDates().some(
      (d) =>
        d.getFullYear() === date.year && d.getMonth() === date.month && d.getDate() === date.day,
    );
  }

  protected getSessionDurationMinutes(entry: JournalEntry): number {
    if (!entry.session) return 0;
    const durationSeconds = this.sessionsService.getSessionDurationInSeconds(entry.session);
    const minutes = Math.floor(durationSeconds / 60);
    return minutes > 0 ? minutes : 1;
  }

  protected openEntryTextDialog(entry: JournalEntry): void {
    const ref = this.dialogService.open(EntryText, {
      width: 'min(90%, 1000px)',
      height: 'min(70%, 700px)',
      closable: true,
      closeOnEscape: true,
      dismissableMask: true,
      data: { entry },
    });

    ref?.onClose.subscribe((result) => {
      if (result) {
        this.patchEntry(result);
      }
    });
  }

  protected goToSessionDetail(sessionId: number) {
    this.router.navigate([RoutePaths.library, RoutePaths.sessions, sessionId]);
  }

  protected confirmDeleteEntry(entryId: number) {
    this.confirmationService.confirm({
      header: 'Confirmar eliminar entrada',
      message: '¿Seguro que desea eliminar la entrada del diario?',
      closable: true,
      closeOnEscape: true,
      icon: 'pi pi-exclamation-circle',
      rejectButtonProps: {
        label: 'Cancelar',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Eliminar',
      },
      accept: () => this.deleteEntry(entryId),
    });
  }

  protected confirmDeleteEntryText(entryId: number) {
    this.confirmationService.confirm({
      header: 'Confirmar eliminar texto',
      message: '¿Seguro que desea eliminar el texto?',
      closable: true,
      closeOnEscape: true,
      icon: 'pi pi-exclamation-circle',
      rejectButtonProps: {
        label: 'Cancelar',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Eliminar',
      },
      accept: () => this.deleteEntryText(entryId),
    });
  }

  private loadAllEntries(): void {
    this.isLoading.set(true);
    this.journalEntryService.getJournalEntriesByUserId().subscribe({
      next: (entries) => {
        this.allJournalEntries.set(entries);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error fetching journal entries:', error);
        this.isLoading.set(false);
      },
    });
  }

  private loadEntriesForDate(date: Date): void {
    this.journalEntryService.getJournalEntriesByDate(date).subscribe({
      next: (entries) => {
        this.selectedDateEntries.set(entries);
      },
      error: (error) => {
        console.error('Error fetching journal entries for date:', error);
        this.selectedDateEntries.set([]);
      },
    });
  }

  private patchEntry(updatedEntry: JournalEntry): void {
    const patch = (list: JournalEntry[]) =>
      list.map((e) => (e.id === updatedEntry.id ? updatedEntry : e));

    this.allJournalEntries.set(patch(this.allJournalEntries()));

    if (this.selectedDate()) {
      this.selectedDateEntries.set(patch(this.selectedDateEntries()));
    }
  }

  private deleteEntry(entryId: number) {
    this.journalEntryService.deleteJournalEntry(entryId).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Entrada del diario eliminada',
          detail: 'Se ha eliminado correctamente la entrada del diario',
          life: 3000,
        });

        this.loadAllEntries();

        const date = this.selectedDate();
        if (date) {
          this.loadEntriesForDate(date);
        }
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error al eliminar la entrada del diario',
          detail: 'Se ha producido un error al eliminar la entrada del diario',
          life: 3000,
        });
      },
    });
  }

  private deleteEntryText(entryId: number): void {
    this.journalEntryService.deleteJournalEntryText(entryId).subscribe({
      next: (updatedEntry) => {
        this.patchEntry(updatedEntry);

        this.messageService.add({
          severity: 'success',
          summary: 'Texto eliminado',
          detail: 'Se ha eliminado el texto de la entrada',
          life: 3000,
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo eliminar el texto de la entrada',
          life: 3000,
        });
      },
    });
  }
}
