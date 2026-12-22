import type { Registration, SiteContent } from "@/content/schema";
import { seedContent } from "@/content/seed";
import { siteContentSchema } from "@/content/schema";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/** Deep merge stored content over the seed so new fields get defaults. */
export function mergeContent(stored: unknown): SiteContent {
  const merge = (base: unknown, patch: unknown): unknown => {
    if (isPlainObject(base) && isPlainObject(patch)) {
      const out: Record<string, unknown> = { ...base };
      for (const key of Object.keys(patch)) out[key] = merge(base[key], patch[key]);
      return out;
    }
    return patch === undefined || patch === null ? base : patch;
  };
  return siteContentSchema.parse(merge(seedContent, stored ?? {}));
}

export type RegistrationInput = Omit<
  Registration,
  "id" | "event_id" | "submitted_at" | "reviewed_at" | "notes"
>;

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60) || "edition";
}
