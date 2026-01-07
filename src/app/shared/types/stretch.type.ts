import { StretchCategory } from './stretch-category.type';
import { StretchStep } from './stretch-step.type';

export interface Stretch {
  id: number;
  title: string;
  image_url: string;
  full_image_url?: string;
  steps?: StretchStep[];
  categoryIds?: number[];
  is_active?: boolean;
  stretches_categories?: StretchCategory[] | null;
}
