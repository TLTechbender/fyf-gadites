import { AppError, appResponse, catchAsync } from "@/shared/lib/apiUtilsServer";
import { getAdminUser } from "@/features/admin/lib/adminSession";
import { store } from "@/shared/lib/supabaseStore";

export const GET = catchAsync(async (request) => {
  const user = await getAdminUser();
  if (!user) throw new AppError(401, "UNAUTHORIZED");

  const eventId = new URL(request.url).searchParams.get("eventId") ?? undefined;
  try {
    const registrations = await store.listRegistrations(eventId);
    return appResponse({ registrations });
  } catch (error) {
    throw new AppError(
      500,
      "INTERNAL",
      error instanceof Error ? error.message : "Could not load submissions",
    );
  }
});
