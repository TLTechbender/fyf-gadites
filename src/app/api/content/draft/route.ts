import { AppError, appResponse, catchAsync } from "@/lib/api/server";
import { getAdminUser } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { siteContentSchema } from "@/content/schema";

export const POST = catchAsync(async (request) => {
  const user = await getAdminUser();
  if (!user) throw new AppError(401, "UNAUTHORIZED");

  const body = (await request.json().catch(() => null)) as { id?: string; draft?: unknown } | null;
  if (!body?.id) throw new AppError(400, "BAD_REQUEST", "Missing edition id.");

  const parsed = siteContentSchema.safeParse(body.draft);
  if (!parsed.success) {
    throw new AppError(422, "VALIDATION", "Content failed validation.", {
      issues: parsed.error.issues.slice(0, 12),
    });
  }

  try {
    const edition = await getStore().saveDraft(body.id, parsed.data);
    return appResponse({ edition });
  } catch (error) {
    throw new AppError(
      500,
      "INTERNAL",
      error instanceof Error ? error.message : "Could not save draft",
    );
  }
});
