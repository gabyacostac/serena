import { Injectable } from '@angular/core';
import { TableNames } from '@shared/constants/tables.constants';
import { Category } from '@shared/types';
import { Observable } from 'rxjs';
import { BaseDatabaseService } from './base-database.service';

@Injectable({
  providedIn: 'root',
})
export class CategoryService extends BaseDatabaseService {
  getCategories(): Observable<Category[]> {
    return this.getAll<Category>(TableNames.categories);
  }
}
