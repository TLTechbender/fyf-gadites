import { AppError, appResponse, catchAsync } from "@/shared/lib/apiUtilsServer";
import { getAdminUser } from "@/features/admin/lib/adminSession";
import { store } from "@/shared/lib/supabaseStore";

export const GET = catchAsync(async () => {
  const user = await getAdminUser();
  if (!user) throw new AppError(401, "UNAUTHORIZED");
  try {
    const editions = await store.listEditions();
    return appResponse({ editions });
  } catch (error) {
    throw new AppError(
      500,
      "INTERNAL",
      error instanceof Error ? error.message : "Could not load editions",
    );
  }
});
