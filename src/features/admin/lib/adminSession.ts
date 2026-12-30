import { createServerSupabase } from "@/shared/lib/supabaseClients";

export type AdminUser = { email: string };

export async function getAdminUser(): Promise<AdminUser | null> {
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getUser();
  return data.user ? { email: data.user.email ?? "" } : null;
}
