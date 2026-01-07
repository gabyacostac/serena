import { Session } from './session.type';

export interface JournalEntry {
  id?: number;
  user_id?: string;
  session_id?: number | null;
  session_snapshot?: JSON | null;
  prompt?: string | null;
  text?: string | null;
  created_at?: Date | string;
  session?: Session;
  mood?: number | null;
}
