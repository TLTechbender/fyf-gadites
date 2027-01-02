import {
  siteContentSchema,
  type SiteContent,
} from "@/shared/content/siteContentSchema";

export function parseContent(stored: unknown): SiteContent | null {
  const result = siteContentSchema.safeParse(stored);
  return result.success ? result.data : null;
}

export function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 60) || "edition"
  );
}
