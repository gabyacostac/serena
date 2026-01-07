import { inject, Injectable } from '@angular/core';
import { TableNames } from '@shared/constants/tables.constants';
import { SessionStretch } from '@shared/types';
import { Session } from '@shared/types/session.type';
import { from, map, Observable, switchMap } from 'rxjs';
import { BaseDatabaseService } from './base-database.service';
import { StretchesService } from './stretches.service';

@Injectable({
  providedIn: 'root',
})
export class SessionsService extends BaseDatabaseService {
  private readonly stretchesService = inject(StretchesService);

  getSessionById(id: number): Observable<Session> {
    return from(
      this.supabase
        .from('sessions')
        .select('*, sessions_stretches(*, stretch:stretches(*))')
        .eq('id', id)
        .single(),
    ).pipe(
      map(({ data, error }: { data: unknown; error: unknown }) => {
        if (error) throw error;
        return this.mapSessionWithImages(data as Session);
      }),
    );
  }

  getPublicSessions(): Observable<Session[]> {
    return this.getAllWhereIs<Session>(
      TableNames.sessions,
      'user_id',
      null,
      `*, sessions_favourites!left(user_id, session_id), sessions_tags(tag_id)`,
    ).pipe(
      map((rows) =>
        rows.map(({ sessions_favourites, ...session }) => ({
          ...(session as Session),
          tagIds: session.sessions_tags?.map((tag) => tag.tag_id) ?? [],
          isFavourite: (sessions_favourites?.length ?? 0) > 0,
        })),
      ),
    );
  }

  getMySessions(): Observable<Session[]> {
    return from(this.supabase.auth.getUser()).pipe(
      switchMap(({ data: { user } }) => {
        if (!user) return from([]);

        return this.getAllWhere<Session>(
          TableNames.sessions,
          'user_id',
          user.id,
          `*,
         sessions_favourites!left(user_id, session_id)`,
        ).pipe(
          map((rows) =>
            rows.map(({ sessions_favourites, ...session }) => ({
              ...(session as Session),
              isFavourite: (sessions_favourites?.length ?? 0) > 0,
            })),
          ),
        );
      }),
    );
  }

  createOrUpdateSession(session: Session): Observable<Session> {
    return this.createOrUpdate<Session>(TableNames.sessions, session);
  }

  mapSessionWithImages(session: Session): Session {
    return {
      ...session,
      sessions_stretches: this.mapSessionStretchesWithImages(session.sessions_stretches ?? []),
    };
  }

  private mapSessionStretchesWithImages(sessions_stretches: SessionStretch[]): SessionStretch[] {
    return sessions_stretches.map((session_stretch) =>
      this.mapSessionStretchWithImage(session_stretch),
    );
  }

  private mapSessionStretchWithImage(session_stretch: SessionStretch): SessionStretch {
    return {
      ...session_stretch,
      stretch: this.stretchesService.mapStretchWithImage(session_stretch.stretch),
    };
  }

  getSessionDurationInSeconds(session: Session): number {
    let totalDuration = 0;

    if (session.rest_duration) {
      totalDuration += session.rest_duration;
    }

    if (session.sessions_stretches && session.sessions_stretches.length > 0) {
      totalDuration += session.sessions_stretches.reduce(
        (sum, stretch) => sum + stretch.duration,
        0,
      );
    }

    return totalDuration;
  }

  softDeleteSession(id: number): Observable<Session> {
    return this.update<Session>(TableNames.sessions, id, { is_active: false } as Partial<Session>);
  }

  recoverSession(id: number): Observable<Session> {
    return this.update<Session>(TableNames.sessions, id, { is_active: true } as Partial<Session>);
  }
}
