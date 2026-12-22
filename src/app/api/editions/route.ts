import { AppError, appResponse, catchAsync } from "@/lib/api/server";
import { getAdminUser } from "@/lib/auth";
import { getStore } from "@/lib/store";

export const GET = catchAsync(async () => {
  const user = await getAdminUser();
  if (!user) throw new AppError(401, "UNAUTHORIZED");
  try {
    const editions = await getStore().listEditions();
    return appResponse({ editions });
  } catch (error) {
    throw new AppError(
      500,
      "INTERNAL",
      error instanceof Error ? error.message : "Could not load editions",
    );
  }
});
