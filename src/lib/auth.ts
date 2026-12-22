import { cookies } from "next/headers";
import { isSupabaseConfigured, createServerSupabase } from "./supabase";

export const DEMO_COOKIE = "fyf_demo_session";
export const DEMO_EMAIL = process.env.DEMO_ADMIN_EMAIL ?? "admin@fyf.local";
export const DEMO_PASSWORD = process.env.DEMO_ADMIN_PASSWORD ?? "fyf-demo";

export type AdminUser = { email: string };

/** The signed-in admin, or null. Demo mode uses a local cookie. */
export async function getAdminUser(): Promise<AdminUser | null> {
  if (!isSupabaseConfigured()) {
    const jar = await cookies();
    return jar.get(DEMO_COOKIE)?.value === "1" ? { email: DEMO_EMAIL } : null;
  }
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getUser();
  return data.user ? { email: data.user.email ?? "" } : null;
}
