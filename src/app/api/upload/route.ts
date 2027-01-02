import { AppError, appResponse, catchAsync } from "@/shared/lib/apiUtilsServer";
import { getAdminUser } from "@/features/admin/lib/adminSession";
import { createAdminSupabase } from "@/shared/lib/supabaseClients";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_LABEL,
} from "@/shared/lib/uploadLimits";

const ALLOWED = new Set<string>(ACCEPTED_IMAGE_TYPES);
const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

export const POST = catchAsync(async (request) => {
  const user = await getAdminUser();
  if (!user) throw new AppError(401, "UNAUTHORIZED");

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    throw new AppError(400, "BAD_REQUEST", "No file provided.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new AppError(
      413,
      "PAYLOAD_TOO_LARGE",
      `Image must be ${MAX_IMAGE_LABEL} or smaller.`,
    );
  }
  if (!ALLOWED.has(file.type)) {
    throw new AppError(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      "Use a JPEG, PNG, WebP or SVG image.",
    );
  }

  const width = Math.max(0, Math.round(Number(form.get("width") ?? 0)));
  const height = Math.max(0, Math.round(Number(form.get("height") ?? 0)));
  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${EXT[file.type]}`;
  const objectPath = `uploads/${filename}`;

  const db = createAdminSupabase();
  const { error } = await db.storage
    .from("site-assets")
    .upload(objectPath, file, { contentType: file.type, upsert: false });
  if (error) throw new AppError(500, "INTERNAL", error.message);
  const { data } = db.storage.from("site-assets").getPublicUrl(objectPath);
  return appResponse({ url: data.publicUrl, path: objectPath, width, height });
});
