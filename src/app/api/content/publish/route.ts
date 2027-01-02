import { revalidatePath } from "next/cache";
import { AppError, appResponse, catchAsync } from "@/shared/lib/apiUtilsServer";
import { getAdminUser } from "@/features/admin/lib/adminSession";
import { store } from "@/shared/lib/supabaseStore";

export const POST = catchAsync(async (request) => {
  const user = await getAdminUser();
  if (!user) throw new AppError(401, "UNAUTHORIZED");

  const body = (await request.json().catch(() => null)) as {
    id?: string;
  } | null;
  if (!body?.id) throw new AppError(400, "BAD_REQUEST", "Missing edition id.");

  try {
    const edition = await store.publish(body.id);
    revalidatePath("/");
    return appResponse({ edition });
  } catch (error) {
    throw new AppError(
      500,
      "INTERNAL",
      error instanceof Error ? error.message : "Could not publish",
    );
  }
});
