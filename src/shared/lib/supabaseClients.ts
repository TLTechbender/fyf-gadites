import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "./database.types";

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export async function createServerSupabase() {
  const cookieStore = await cookies();
  return createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component: cookies are read-only there.
        }
      },
    },
  });
}

/**
 * Service-role client — server only.
 *
 * After reading the docs and seeing I'd need a proxy.ts at the root plus one in
 * lib/supabase, I wasn't interested. From experience, that proxy can become
 * problematic deploying on Vercel, so I'm skipping that route entirely —
 * the browser never talks to Supabase directly, it only hits our API routes,
 * which also means no session-caching wahala and no random logouts.
 *
 * So I'm using createClient directly with the service-role key, and that comes
 * with one caveat: it bypasses RLS and reads the secret straight, so extra care
 * must be taken whenever it's called. On admin routes that's handled by gating
 * every call behind getAdminUser() first (only exceptions: the public page
 * reading `published` and the form POST, which do their own validation).
 *
 * The URL + anon key up there are NEXT_PUBLIC_ by design (anon got zero
 * policies), but SUPABASE_SERVICE_ROLE_KEY isn't, so Next never inlines the
 * key into browser JS. Plus this file imports next/headers, so trying to bundle
 * it client-side fails the build anyway.
 */
export function createAdminSupabase() {
  return createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
