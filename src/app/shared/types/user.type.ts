import { AuthError, User } from '@supabase/supabase-js';

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface UpdateUserResponse {
  data: { user: User | null };
  error: AuthError | null;
}
