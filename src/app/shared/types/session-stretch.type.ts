import { Stretch } from './stretch.type';

export interface SessionStretch {
  id: number;
  duration: number;
  position: number;
  stretch: Stretch;
  created_at: Date;
  session_id: number;
  stretch_id: number;
}
