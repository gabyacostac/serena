import { Injectable } from '@angular/core';
import { SessionStretch } from '@shared/types';
import { from, Observable, of, switchMap } from 'rxjs';
import { BaseDatabaseService } from './base-database.service';

@Injectable({
  providedIn: 'root',
})
export class SessionsStretchesService extends BaseDatabaseService {
  private readonly table = 'sessions_stretches';

  replaceSessionStretches(
    sessionId: number,
    sessionStretches: Partial<SessionStretch>[]
  ): Observable<SessionStretch[]> {
    return from(this.supabase.from(this.table).delete().eq('session_id', sessionId)).pipe(
      switchMap(({ error }) => {
        if (error) throw error;

        if (sessionStretches.length === 0) return of([] as SessionStretch[]);

        return this.createMany<SessionStretch>(this.table, sessionStretches);
      })
    );
  }
}
