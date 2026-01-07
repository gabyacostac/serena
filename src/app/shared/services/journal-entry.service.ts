import { inject, Injectable } from '@angular/core';
import { TableNames } from '@shared/constants/tables.constants';
import { JournalEntry } from '@shared/types';
import { from, map, Observable, switchMap } from 'rxjs';
import { BaseDatabaseService } from './base-database.service';
import { SessionsService } from './sessions.service';

@Injectable({
  providedIn: 'root',
})
export class JournalEntryService extends BaseDatabaseService {
  private readonly sessionsService = inject(SessionsService);

  getJournalEntryById(id: number): Observable<JournalEntry> {
    return this.getById<JournalEntry>(TableNames.journalEntries, id);
  }

  getJournalEntriesByDate(date: Date): Observable<JournalEntry[]> {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    return this.getAllInDateRange<JournalEntry>(
      TableNames.journalEntries,
      'created_at',
      startDate.toISOString(),
      endDate.toISOString(),
      '*, session:sessions(*, sessions_stretches(*, stretch:stretches(*)))',
    ).pipe(map((entries) => entries.map((entry) => this.mapJournalEntryWithSession(entry))));
  }

  getJournalEntriesByUserId(): Observable<JournalEntry[]> {
    return from(this.supabase.auth.getUser()).pipe(
      switchMap(({ data: { user } }) => {
        if (!user) {
          return from([]);
        }
        return from(
          this.supabase
            .from(TableNames.journalEntries)
            .select('*, session:sessions(*, sessions_stretches(*, stretch:stretches(*)))')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false }),
        ).pipe(
          map(({ data, error }: { data: unknown; error: unknown }) => {
            if (error) throw error;
            return ((data as JournalEntry[]) || []).map((entry) =>
              this.mapJournalEntryWithSession(entry),
            );
          }),
        );
      }),
    );
  }

  createJournalEntry(journal_entry: JournalEntry): Observable<JournalEntry> {
    return this.create<JournalEntry>(TableNames.journalEntries, journal_entry);
  }

  updateJournalEntryText(id: number, text: string): Observable<JournalEntry> {
    return from(
      this.supabase
        .from(TableNames.journalEntries)
        .update({ text })
        .eq('id', id)
        .select('*, session:sessions(*, sessions_stretches(*, stretch:stretches(*)))'),
    ).pipe(
      map(({ data, error }: { data: unknown; error: unknown }) => {
        if (error) throw error;
        if (!data || (Array.isArray(data) && data.length === 0)) {
          throw new Error('Journal entry not found');
        }
        const entry = Array.isArray(data) ? data[0] : data;
        return this.mapJournalEntryWithSession(entry as JournalEntry);
      }),
    );
  }

  deleteJournalEntry(id: number): Observable<JournalEntry> {
    return this.delete<JournalEntry>(TableNames.journalEntries, id);
  }

  deleteJournalEntryText(id: number): Observable<JournalEntry> {
    return from(
      this.supabase
        .from(TableNames.journalEntries)
        .update({ text: null })
        .eq('id', id)
        .select('*, session:sessions(*, sessions_stretches(*, stretch:stretches(*)))'),
    ).pipe(
      map(({ data, error }: { data: unknown; error: unknown }) => {
        if (error) throw error;
        if (!data || (Array.isArray(data) && data.length === 0)) {
          throw new Error('Journal entry not found');
        }
        const entry = Array.isArray(data) ? data[0] : data;
        return this.mapJournalEntryWithSession(entry as JournalEntry);
      }),
    );
  }

  mapJournalEntryWithSession(entry: JournalEntry): JournalEntry {
    return {
      ...entry,
      session: entry.session ? this.sessionsService.mapSessionWithImages(entry.session) : undefined,
    };
  }
}
