import { AppError, appResponse, catchAsync } from "@/shared/lib/apiUtilsServer";
import { createServerSupabase } from "@/shared/lib/supabaseClients";

export const POST = catchAsync(async (request) => {
  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
  };
  const email = body.email?.trim() ?? "";
  const password = body.password ?? "";
  if (!email || !password) {
    throw new AppError(400, "BAD_REQUEST", "Enter your email and password.");
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    throw new AppError(401, "UNAUTHORIZED", error.message);
  }
  return appResponse({ ok: true });
});
