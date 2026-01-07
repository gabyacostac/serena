import { Tag } from './tag.type';

export interface SessionTag {
  id: number;
  session_id: number;
  tag_id: number;
  tag: Tag;
  created_at: Date;
}
