import { AppError, appResponse, catchAsync } from "@/shared/lib/apiUtilsServer";
import { store } from "@/shared/lib/supabaseStore";
import { buildRegistrationSchema, formErrors } from "@/features/landing/lib/registrationFormSchema";
import { isCoreColumn } from "@/shared/content/siteContentSchema";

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

  const edition = await store.getLiveEdition();
  if (!edition) throw new AppError(500, "INTERNAL", "No live edition is configured.");

  const parsed = buildRegistrationSchema(edition.published.registration.form.fields).safeParse(body);
  if (!parsed.success) {
    throw new AppError(422, "VALIDATION", "Please check the highlighted fields.", {
      fieldErrors: formErrors(parsed.error),
    });
  }
  const data = parsed.data as Record<string, string | boolean>;

  // Honeypot: bots fill this hidden field. Pretend success, store nothing.
  if (String(data.botField ?? "").trim()) {
    return appResponse({ ok: true });
  }

  const core: Record<string, unknown> = {};
  const answers: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (key === "consent" || key === "botField") continue;
    if (isCoreColumn(key)) core[key] = value;
    else answers[key] = value;
  }

  try {
    await store.addRegistration(edition.id, {
      ...core,
      consent: data.consent === true,
      answers,
    } as Parameters<typeof store.addRegistration>[1]);
  } catch {
    throw new AppError(
      500,
      "INTERNAL",
      "We couldn't save your registration. Please try again in a moment.",
    );
  }

  return appResponse({ ok: true });
});
