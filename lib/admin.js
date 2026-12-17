import { createClient } from "@supabase/supabase-js";

// Server only: the secret key bypasses RLS
export const admin = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
