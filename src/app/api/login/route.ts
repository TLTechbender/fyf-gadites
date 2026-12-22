import { cookies } from "next/headers";
import { AppError, appResponse, catchAsync } from "@/lib/api/server";
import { DEMO_COOKIE, DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/auth";
import { createServerSupabase, isSupabaseConfigured } from "@/lib/supabase";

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

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabase();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      throw new AppError(401, "UNAUTHORIZED", error.message);
    }
    return appResponse({ ok: true });
  }

  if (email !== DEMO_EMAIL || password !== DEMO_PASSWORD) {
    throw new AppError(401, "UNAUTHORIZED", "Invalid email or password.");
  }
  const jar = await cookies();
  jar.set(DEMO_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return appResponse({ ok: true });
});
