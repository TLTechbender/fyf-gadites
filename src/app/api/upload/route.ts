import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { AppError, appResponse, catchAsync } from "@/lib/api/server";
import { getAdminUser } from "@/lib/auth";
import { createAdminSupabase, isSupabaseServerConfigured } from "@/lib/supabase";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/svg+xml"]);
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
  if (file.size > MAX_BYTES) {
    throw new AppError(413, "PAYLOAD_TOO_LARGE", "Image must be 5 MB or smaller.");
  }
  if (!ALLOWED.has(file.type)) {
    throw new AppError(415, "UNSUPPORTED_MEDIA_TYPE", "Use a JPEG, PNG, WebP or SVG image.");
  }

  const width = Math.max(0, Math.round(Number(form.get("width") ?? 0)));
  const height = Math.max(0, Math.round(Number(form.get("height") ?? 0)));
  const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.${EXT[file.type]}`;

  if (isSupabaseServerConfigured()) {
    const db = createAdminSupabase();
    const objectPath = `uploads/${filename}`;
    const { error } = await db.storage
      .from("site-assets")
      .upload(objectPath, file, { contentType: file.type, upsert: false });
    if (error) {
      throw new AppError(500, "INTERNAL", error.message);
    }
    const { data } = db.storage.from("site-assets").getPublicUrl(objectPath);
    return appResponse({ url: data.publicUrl, path: objectPath, width, height });
  }

  // Demo mode: keep uploads on the local disk under public/uploads.
  const dir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));
  return appResponse({
    url: `/uploads/${filename}`,
    path: `uploads/${filename}`,
    width,
    height,
  });
});
