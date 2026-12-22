import { AppError, appResponse, catchAsync } from "@/lib/api/server";
import { getAdminUser } from "@/lib/auth";
import { getStore } from "@/lib/store";

export const POST = catchAsync(async (request) => {
  const user = await getAdminUser();
  if (!user) throw new AppError(401, "UNAUTHORIZED");

  const body = (await request.json().catch(() => null)) as
    | { name?: string; cloneFromId?: string }
    | null;
  const name = body?.name?.trim();
  if (!name) throw new AppError(400, "BAD_REQUEST", "Edition name is required.");

  try {
    const edition = await getStore().createEdition({ name, cloneFromId: body?.cloneFromId });
    return appResponse({ edition });
  } catch (error) {
    throw new AppError(
      500,
      "INTERNAL",
      error instanceof Error ? error.message : "Could not create edition",
    );
  }
});
