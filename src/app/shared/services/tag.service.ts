import { Injectable } from '@angular/core';
import { TableNames } from '@shared/constants/tables.constants';
import { Tag } from '@shared/types';
import { Observable } from 'rxjs';
import { BaseDatabaseService } from './base-database.service';

@Injectable({
  providedIn: 'root',
})
export class TagService extends BaseDatabaseService {
  getTags(): Observable<Tag[]> {
    return this.getAll<Tag>(TableNames.tags);
  }
}
