import { AppError, catchAsync } from "@/shared/lib/apiUtilsServer";
import { supabaseUrl } from "@/shared/lib/supabaseClients";

/**
 * Streams an allowlisted image as an attachment so Download works for both
 * bundled assets and cross-origin Supabase Storage URLs.
 */
function isAllowed(raw: string): URL | null {
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw, "http://local.invalid");
  } catch {
    return null;
  }
  const isLocal = url.hostname === "local.invalid" &&
    (url.pathname.startsWith("/assets/") || url.pathname.startsWith("/uploads/"));
  const isSupabase = Boolean(supabaseUrl) && raw.startsWith(supabaseUrl) &&
    raw.includes("/storage/v1/object/public/site-assets/");
  if (!isLocal && !isSupabase) return null;
  return url;
}

export const GET = catchAsync(async (request) => {
  const raw = new URL(request.url).searchParams.get("url") ?? "";
  const url = isAllowed(raw);
  if (!url) throw new AppError(400, "BAD_REQUEST", "That image isn't downloadable.");

  const target = isLocalHost(url)
    ? new URL(raw, request.url).toString()
    : raw;

  const upstream = await fetch(target);
  if (!upstream.ok || !upstream.body) {
    throw new AppError(404, "NOT_FOUND", "Image not found.");
  }

  const name = decodeURIComponent(url.pathname.split("/").pop() || "poster.jpg")
    .replace(/[^a-zA-Z0-9._-]/g, "-");
  return new Response(upstream.body, {
    headers: {
      "content-type": upstream.headers.get("content-type") ?? "application/octet-stream",
      "content-disposition": `attachment; filename="${name}"`,
      "cache-control": "private, max-age=3600",
    },
  });
});

function isLocalHost(url: URL): boolean {
  return url.hostname === "local.invalid";
}
