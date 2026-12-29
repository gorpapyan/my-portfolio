import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/database.types';
import { supabaseConfig } from './config';

if (!supabaseConfig.anonKey?.trim()) {
  throw new Error('Set VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY or VITE_SUPABASE_ANON_KEY.');
}

export const supabase = createClient<Database>(
  supabaseConfig.url,
  supabaseConfig.anonKey
);
