import { AppError, appResponse, catchAsync } from "@/lib/api/server";
import { getStore } from "@/lib/store";
import { fieldErrors, registrationBodySchema } from "@/lib/validation";

export const runtime = "nodejs";

const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 5) return true;
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

export const POST = catchAsync(async (request) => {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  if (rateLimited(ip)) {
    throw new AppError(429, "RATE_LIMITED", "Too many attempts. Please wait a minute and try again.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new AppError(400, "BAD_REQUEST", "Invalid request body.");
  }

  const parsed = registrationBodySchema.safeParse(body);
  if (!parsed.success) {
    throw new AppError(422, "VALIDATION", "Please check the highlighted fields.", {
      fieldErrors: fieldErrors(parsed.error),
    });
  }
  const data = parsed.data;

  // Honeypot: bots fill this hidden field. Pretend success, store nothing.
  if (data.botField.trim()) {
    return appResponse({ ok: true });
  }

  try {
    await getStore().addRegistration(null, {
      full_name: data.fullName,
      nickname: data.nickname,
      gender: data.gender,
      whatsapp: data.whatsapp,
      department: data.department,
      faculty: data.faculty,
      current_level: data.currentLevel,
      hostel_address: data.hostelAddress,
      expectations: data.expectations,
      referral_source: data.referralSource,
      told_friend: data.toldFriend,
      consent: data.consent,
    });
  } catch {
    throw new AppError(
      500,
      "INTERNAL",
      "We couldn't save your registration. Please try again in a moment.",
    );
  }

  return appResponse({ ok: true });
});
