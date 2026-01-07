import { Category } from './category.type';

export interface StretchCategory {
  id: number;
  category_id: number;
  stretch_id: number;
  created_at: Date;
  category: Category;
}
