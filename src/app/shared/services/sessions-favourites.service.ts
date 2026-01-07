import { inject, Injectable } from '@angular/core';
import { TableNames } from '@shared/constants/tables.constants';
import { Session } from '@shared/types';
import { from, map, Observable, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { BaseDatabaseService } from './base-database.service';

@Injectable({
  providedIn: 'root',
})
export class SessionsFavouritesService extends BaseDatabaseService {
  private readonly authService = inject(AuthService);

  getSessionsFavourites(): Observable<Session[]> {
    return from(this.supabase.auth.getUser()).pipe(
      switchMap(({ data: { user } }) => {
        if (!user) return from([[] as Session[]]);

        return this.getAllWhere<{ sessions: Session | null }>(
          TableNames.sessionsFavourites,
          'user_id',
          user.id,
          'sessions(*)'
        ).pipe(
          map((rows) =>
            rows
              .map((r) => r.sessions)
              .filter((s): s is Session => !!s)
              .map((s) => ({ ...s, isFavourite: true }))
          )
        );
      })
    );
  }

  isSessionFavourite(sessionId: number): Observable<boolean> {
    return from(this.supabase.auth.getUser()).pipe(
      switchMap(({ data: { user } }) => {
        if (!user) return throwError(() => new Error('Not authenticated'));

        return from(
          this.supabase
            .from(TableNames.sessionsFavourites)
            .select('id')
            .eq('user_id', user.id)
            .eq('session_id', sessionId)
            .maybeSingle()
        ).pipe(
          map(({ data, error }) => {
            if (error) throw error;
            return !!data;
          })
        );
      })
    );
  }

  toggleSessionFavourite(sessionId: number) {
    return from(this.supabase.auth.getUser()).pipe(
      switchMap(({ data: { user } }) => {
        if (!user) return throwError(() => new Error('Not authenticated'));

        return from(
          this.supabase
            .from(TableNames.sessionsFavourites)
            .select('id')
            .eq('user_id', user.id)
            .eq('session_id', sessionId)
            .maybeSingle()
        ).pipe(
          switchMap(({ data, error }) => {
            if (error) throw error;

            if (data?.id) {
              return from(
                this.supabase.from(TableNames.sessionsFavourites).delete().eq('id', data.id)
              ).pipe(
                map(({ error: delError }) => {
                  if (delError) throw delError;
                  return { isFavourite: false };
                })
              );
            }

            return from(
              this.supabase
                .from(TableNames.sessionsFavourites)
                .insert({ user_id: user.id, session_id: sessionId })
            ).pipe(
              map(({ error: insError }) => {
                if (insError) throw insError;
                return { isFavourite: true };
              })
            );
          })
        );
      })
    );
  }
}
