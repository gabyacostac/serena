import { computed, inject, Injectable, signal } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { finalize, from, map, Observable } from 'rxjs';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root',
})
export class BaseDatabaseService {
  readonly supabase: SupabaseClient = inject(SupabaseService).client;

  readonly loading = signal({
    read: 0,
    write: 0,
    delete: 0,
  });

  readonly isLoadingRead = computed(() => this.loading().read > 0);
  readonly isLoadingWrite = computed(() => this.loading().write > 0);
  readonly isLoadingDelete = computed(() => this.loading().delete > 0);
  readonly isLoadingAny = computed(() => {
    const l = this.loading();
    return l.read > 0 || l.write > 0 || l.delete > 0;
  });

  /**
   * Obtiene un registro por su ID
   * @example
   * getStretchById(5): Observable<Stretch> {
   *   return this.getById<Stretch>(TableNames.stretches, 5);
   * }
   */
  getById<T>(tableName: string, id: number | string): Observable<T> {
    return this.trackLoading(
      'read',
      from(this.supabase.from(tableName).select('*').eq('id', id).single()).pipe(
        map(({ data, error }: { data: unknown; error: unknown }) => {
          if (error) throw error;
          return data as T;
        }),
      ),
    );
  }

  /**
   * Obtiene todos los registros de una tabla
   * @example
   * getStretches(): Observable<Stretch[]> {
   *   return this.getAll<Stretch>(TableNames.stretches);
   * }
   */
  getAll<T>(tableName: string, select = '*'): Observable<T[]> {
    return this.trackLoading(
      'read',
      from(this.supabase.from(tableName).select(select)).pipe(
        map(({ data, error }: { data: unknown; error: unknown }) => {
          if (error) throw error;
          return (data as T[]) || [];
        }),
      ),
    );
  }

  /**
   * Obtiene registros filtrando por igualdad en una columna
   * @example
   * getStretchStepsById(stretchId: number): Observable<StretchStep[]> {
   *   return this.getAllWhere<StretchStep>(
   *     TableNames.stretchSteps,
   *     'stretch_id',
   *     stretchId
   *   );
   * }
   */
  getAllWhere<T>(
    tableName: string,
    filterColumn: string,
    filterValue: unknown,
    select = '*',
  ): Observable<T[]> {
    return this.trackLoading(
      'read',
      from(this.supabase.from(tableName).select(select).eq(filterColumn, filterValue)).pipe(
        map(({ data, error }: { data: unknown; error: unknown }) => {
          if (error) throw error;
          return (data as T[]) || [];
        }),
      ),
    );
  }

  /**
   * Obtiene registros filtrando por IS (para NULL checks)
   * @example
   * getPublicSessions(): Observable<Session[]> {
   *   return this.getAllWhereIs<Session>(
   *     TableNames.sessions,
   *     'user_id',
   *     null
   *   );
   * }
   */
  getAllWhereIs<T>(
    tableName: string,
    filterColumn: string,
    filterValue: unknown,
    select = '*',
  ): Observable<T[]> {
    return this.trackLoading(
      'read',
      from(this.supabase.from(tableName).select(select).is(filterColumn, filterValue)).pipe(
        map(({ data, error }: { data: unknown; error: unknown }) => {
          if (error) throw error;
          return (data as T[]) || [];
        }),
      ),
    );
  }

  /**
   * Obtiene registros en un rango de fechas
   * @example
   * getJournalEntriesByDate(date): Observable<JournalEntry[]> {
   *   return this.getAllInDateRange<JournalEntry>(
   *     TableNames.journalEntries,
   *     'created_at',
   *     startDate.toISOString(),
   *     endDate.toISOString()
   *   );
   * }
   */
  getAllInDateRange<T>(
    tableName: string,
    dateColumn: string,
    startDate: string,
    endDate: string,
    select = '*',
  ): Observable<T[]> {
    return this.trackLoading(
      'read',
      from(
        this.supabase
          .from(tableName)
          .select(select)
          .gte(dateColumn, startDate)
          .lte(dateColumn, endDate),
      ).pipe(
        map(({ data, error }: { data: unknown; error: unknown }) => {
          if (error) throw error;
          return (data as T[]) || [];
        }),
      ),
    );
  }

  /**
   * Obtiene registros con ordenamiento
   * @example
   * getRecentJournalEntries(): Observable<JournalEntry[]> {
   *   return this.getAllOrdered<JournalEntry>(
   *     TableNames.journalEntries,
   *     'created_at',
   *     { ascending: false }
   *   );
   * }
   */
  getAllOrdered<T>(
    tableName: string,
    orderBy: string,
    options: { ascending: boolean },
    select = '*',
  ): Observable<T[]> {
    return this.trackLoading(
      'read',
      from(this.supabase.from(tableName).select(select).order(orderBy, options)).pipe(
        map(({ data, error }: { data: unknown; error: unknown }) => {
          if (error) throw error;
          return (data as T[]) || [];
        }),
      ),
    );
  }

  /**
   * Crea un nuevo registro o actualiza uno existente
   * @example
   * createOrUpdateSession(session: Session): Observable<Session> {
   *   return this.createOrUpdate<Session>(TableNames.sessions, session);
   * }
   */
  createOrUpdate<T>(tableName: string, payload: Partial<T>, onConflict = 'id'): Observable<T> {
    return this.trackLoading(
      'write',
      from(this.supabase.from(tableName).upsert(payload, { onConflict }).select().single()).pipe(
        map(({ data, error }: { data: T | null; error: unknown }) => {
          if (error) throw error;
          return data as T;
        }),
      ),
    );
  }

  /**
   * Crea un nuevo registro
   * @example
   * createSession(session: Session): Observable<Session> {
   *   return this.create<Session>(TableNames.sessions, session);
   * }
   */
  create<T>(tableName: string, payload: Partial<T>): Observable<T> {
    return this.trackLoading(
      'write',
      from(this.supabase.from(tableName).insert([payload]).select().single()).pipe(
        map(({ data, error }: { data: unknown; error: unknown }) => {
          if (error) throw error;
          return data as T;
        }),
      ),
    );
  }

  /**
   * Crea múltiples registros en una sola operación
   * @example
   * createSessionStretches(stretches): Observable<SessionStretch[]> {
   *   return this.createMany<SessionStretch>(TableNames.sessionStretches, stretches);
   * }
   */
  createMany<T>(tableName: string, payload: Partial<T>[], select = '*'): Observable<T[]> {
    return this.trackLoading(
      'write',
      from(
        this.supabase
          .from(tableName)
          .insert(payload as T[])
          .select(select),
      ).pipe(
        map(({ data, error }) => {
          if (error) throw error;
          return (data ?? []) as T[];
        }),
      ),
    );
  }

  /**
   * Actualiza un registro por ID
   * @example
   * updateSession(id, sessionData): Observable<Session> {
   *   return this.update<Session>(TableNames.sessions, id, sessionData);
   * }
   */
  update<T>(tableName: string, id: number | string, payload: Partial<T>): Observable<T> {
    return this.trackLoading(
      'write',
      from(this.supabase.from(tableName).update(payload).eq('id', id).select().single()).pipe(
        map(({ data, error }: { data: unknown; error: unknown }) => {
          if (error) throw error;
          return data as T;
        }),
      ),
    );
  }

  /**
   * Actualiza un registro con filtro personalizado
   * @example
   * updateJournalEntry(id, { text }): Observable<JournalEntry> {
   *   return this.updateWhere<JournalEntry>(
   *     TableNames.journalEntries,
   *     'id',
   *     id,
   *     { text }
   *   );
   * }
   */
  updateWhere<T>(
    tableName: string,
    filterColumn: string,
    filterValue: unknown,
    payload: Partial<T>,
    select = '*',
  ): Observable<T | T[]> {
    return this.trackLoading(
      'write',
      from(
        this.supabase.from(tableName).update(payload).eq(filterColumn, filterValue).select(select),
      ).pipe(
        map(({ data, error }: { data: unknown; error: unknown }) => {
          if (error) throw error;
          if (Array.isArray(data) && data.length === 1) {
            return data[0] as T;
          }
          return (data as T[]) || [];
        }),
      ),
    );
  }

  /**
   * Elimina un registro por ID
   */
  delete<T>(tableName: string, id: number | string): Observable<T> {
    return this.trackLoading(
      'delete',
      from(this.supabase.from(tableName).delete().eq('id', id).select().single()).pipe(
        map(({ data, error }: { data: unknown; error: unknown }) => {
          if (error) throw error;
          return data as T;
        }),
      ),
    );
  }

  /**
   * Ejecuta una query personalizada para casos complejos
   * Útil para queries que no encajan en los métodos anteriores
   * @example
   * getComplexData(): Observable<CustomData> {
   *   return this.executeQuery<CustomData>(
   *     this.supabase
   *       .from(TableNames.sessions)
   *       .select('*, sessions_stretches(*, stretch:stretches(*))')
   *       .eq('id', sessionId)
   *       .single()
   *   );
   * }
   */
  executeQuery<T>(query: Promise<{ data: T | null; error: unknown }>): Observable<T> {
    return this.trackLoading(
      'read',
      from(query).pipe(
        map(({ data, error }) => {
          if (error) throw error;
          return data as T;
        }),
      ),
    );
  }

  private trackLoading<T>(op: 'read' | 'write' | 'delete', source$: Observable<T>): Observable<T> {
    this.loading.update((s) => ({ ...s, [op]: s[op] + 1 }));
    return source$.pipe(
      finalize(() => this.loading.update((s) => ({ ...s, [op]: Math.max(0, s[op] - 1) }))),
    );
  }
}
