import { AppError, appResponse, catchAsync } from "@/shared/lib/apiUtilsServer";
import { createServerSupabase } from "@/shared/lib/supabaseClients";
import { loginSchema } from "@/features/admin/lib/loginSchema";

export const POST = catchAsync(async (request) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new AppError(400, "BAD_REQUEST", "Invalid request body.");
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    throw new AppError(
      400,
      "BAD_REQUEST",
      parsed.error.issues[0]?.message ?? "Enter your email and password.",
      { fieldErrors },
    );
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    throw new AppError(401, "UNAUTHORIZED", error.message);
  }
  return appResponse({ ok: true });
});
