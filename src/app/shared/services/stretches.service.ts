import { Injectable } from '@angular/core';
import { TableNames } from '@shared/constants/tables.constants';
import { Stretch, StretchStep } from '@shared/types';
import { Observable, map } from 'rxjs';
import { BaseDatabaseService } from './base-database.service';

@Injectable({
  providedIn: 'root',
})
export class StretchesService extends BaseDatabaseService {
  getStretchById(id: number): Observable<Stretch> {
    return this.getById<Stretch>(TableNames.stretches, id).pipe(
      map((stretch) => this.mapStretchWithImage(stretch)),
    );
  }

  getStretches(): Observable<Stretch[]> {
    return this.getAllWhere<Stretch>(
      TableNames.stretches,
      'is_active',
      true,
      `*, stretches_categories(category_id)`,
    ).pipe(
      map((rows) =>
        rows.map(({ stretches_categories, ...stretch }) => ({
          ...(stretch as Stretch),
          categoryIds: stretches_categories?.map((category) => category.category_id) ?? [],
        })),
      ),
      map((stretches) => stretches.map((s) => this.mapStretchWithImage(s))),
    );
  }

  getStretchStepsById(stretchId: number): Observable<StretchStep[]> {
    return this.getAllWhere<StretchStep>(TableNames.stretchSteps, 'stretch_id', stretchId);
  }

  getPublicUrl(bucket: string, path: string): string {
    const { data } = this.supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  mapStretchWithImage(stretch: Stretch): Stretch {
    return {
      ...stretch,
      full_image_url: this.getPublicUrl(TableNames.stretches, stretch.image_url),
    };
  }
}
