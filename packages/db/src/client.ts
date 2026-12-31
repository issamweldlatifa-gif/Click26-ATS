import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createBrowserClient, createServerClient } from "@supabase/ssr";

function publicEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  return { url, key };
}

/** Anonymous client: safe in the browser. RLS limits it to published jobs, CV uploads and RPCs. */
export function createPublicClient(): SupabaseClient {
  const { url, key } = publicEnv();
  return createClient(url, key);
}

/**
 * Anonymous client for server rendering. GET requests are cached by Next.js for `seconds`,
 * so a visit does not query Supabase again until the cache expires. Publishing a job or
 * changing the hero shows up within that many seconds.
 */
export function createCachedPublicClient(seconds: number): SupabaseClient {
  const { url, key } = publicEnv();
  const cachedFetch: typeof fetch = (input, init) =>
    fetch(input, { ...init, next: { revalidate: seconds } } as RequestInit);
  return createClient(url, key, { global: { fetch: cachedFetch } });
}

/** Browser client that keeps the staff session in cookies. */
export function createBrowserSupabase(): SupabaseClient {
  const { url, key } = publicEnv();
  return createBrowserClient(url, key);
}

type CookieStore = {
  getAll(): { name: string; value: string }[];
  set?(name: string, value: string, options?: object): void;
};

/** Server client bound to request cookies (Server Components, Server Actions, layouts). */
export function createCookieClient(store: CookieStore): SupabaseClient {
  const { url, key } = publicEnv();
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return store.getAll();
      },
      setAll(list: { name: string; value: string; options?: object }[]) {
        try {
          list.forEach(({ name, value, options }) => store.set?.(name, value, options));
        } catch {
          // Called from a Server Component: cookies are refreshed by middleware/actions instead.
        }
      },
    },
  });
}

/** Service-role client. Server-only and never used by the public sites. */
export function createSecretClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Missing Supabase server env vars");
  return createClient(url, key, { auth: { persistSession: false } });
}
