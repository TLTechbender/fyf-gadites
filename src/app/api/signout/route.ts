import { cookies } from "next/headers";
import { appResponse, catchAsync } from "@/lib/api/server";
import { DEMO_COOKIE } from "@/lib/auth";
import { createServerSupabase, isSupabaseConfigured } from "@/lib/supabase";

export const POST = catchAsync(async () => {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabase();
    await supabase.auth.signOut();
  } else {
    const jar = await cookies();
    jar.delete(DEMO_COOKIE);
  }
  return appResponse({ ok: true });
});
