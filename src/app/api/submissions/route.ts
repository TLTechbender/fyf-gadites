import { AppError, appResponse, catchAsync } from "@/lib/api/server";
import { getAdminUser } from "@/lib/auth";
import { getStore } from "@/lib/store";

export const GET = catchAsync(async (request) => {
  const user = await getAdminUser();
  if (!user) throw new AppError(401, "UNAUTHORIZED");

  const eventId = new URL(request.url).searchParams.get("eventId") ?? undefined;
  try {
    const registrations = await getStore().listRegistrations(eventId);
    return appResponse({ registrations });
  } catch (error) {
    throw new AppError(
      500,
      "INTERNAL",
      error instanceof Error ? error.message : "Could not load submissions",
    );
  }
});
