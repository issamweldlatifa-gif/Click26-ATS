import { createClient } from "@supabase/supabase-js";

/** Public client: safe for the browser. RLS governs what it can read/write. */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Missing Supabase public env vars");
  return createClient(url, key);
}

/** Server-only client with the secret key. Never import from client components. */
export function createServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Missing Supabase server env vars");
  return createClient(url, key, { auth: { persistSession: false } });
}
