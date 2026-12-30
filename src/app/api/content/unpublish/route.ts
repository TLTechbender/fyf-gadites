import { revalidatePath } from "next/cache";
import { AppError, appResponse, catchAsync } from "@/shared/lib/apiUtilsServer";
import { getAdminUser } from "@/features/admin/lib/adminSession";
import { store } from "@/shared/lib/supabaseStore";

export const POST = catchAsync(async () => {
  const user = await getAdminUser();
  if (!user) throw new AppError(401, "UNAUTHORIZED");

  try {
    await store.unpublishAll();
    revalidatePath("/");
    return appResponse({ ok: true });
  } catch (error) {
    throw new AppError(
      500,
      "INTERNAL",
      error instanceof Error ? error.message : "Could not unpublish",
    );
  }
});
