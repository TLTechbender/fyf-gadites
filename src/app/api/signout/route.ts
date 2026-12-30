import { appResponse, catchAsync } from "@/shared/lib/apiUtilsServer";
import { createServerSupabase } from "@/shared/lib/supabaseClients";

export const POST = catchAsync(async () => {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  return appResponse({ ok: true });
});
