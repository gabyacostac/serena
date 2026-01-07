import { SessionFavourite } from './session-favourite.type';
import { SessionStretch } from './session-stretch.type';
import { SessionTag } from './session-tag.type';

export interface Session {
  id?: number | null;
  title?: string | null;
  rest_duration?: number | null;
  user_id?: string | null;
  created_at?: Date | null;
  sessions_stretches?: SessionStretch[];
  sessions_favourites?: SessionFavourite[];
  sessions_tags?: SessionTag[] | null;

  tagIds?: number[];
  isFavourite?: boolean;
  is_active?: boolean;
}
