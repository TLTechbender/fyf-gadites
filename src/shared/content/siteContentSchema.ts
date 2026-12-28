import { z } from "zod";

export const imageRefSchema = z.object({
  url: z.string().min(1),
  path: z.string().default(""),
  alt: z.string().default(""),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  focalPoint: z
    .object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) })
    .optional(),
});

export type ImageRef = z.infer<typeof imageRefSchema>;

/**
 * Inline styling for a slice of a text field. Only `color` and the fixed
 * `decorate` flag exist — no arbitrary HTML, so the layout stays locked.
 */
export const styledRangeSchema = z.object({
  start: z.number().int().min(0),
  end: z.number().int().min(0),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  decorate: z.boolean().optional(),
});

export type StyledRange = z.infer<typeof styledRangeSchema>;

export const richTextSchema = z.object({
  text: z.string(),
  ranges: z.array(styledRangeSchema).default([]),
});

export type RichText = z.infer<typeof richTextSchema>;

export type RichSegment = {
  text: string;
  color?: string;
  decorate?: boolean;
};

/** Turn a rich text value into adjacent plain segments for rendering. */
export function toSegments(value: RichText): RichSegment[] {
  const len = value.text.length;
  if (!len) return [];
  const bounds = new Set<number>([0, len]);
  const ranges = value.ranges
    .map((r) => ({
      start: Math.max(0, Math.min(len, Math.min(r.start, r.end))),
      end: Math.max(0, Math.min(len, Math.max(r.start, r.end))),
      color: r.color,
      decorate: r.decorate,
    }))
    .filter((r) => r.end > r.start);
  for (const r of ranges) {
    bounds.add(r.start);
    bounds.add(r.end);
  }
  const sorted = [...bounds].sort((a, b) => a - b);
  const out: RichSegment[] = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const start = sorted[i];
    const end = sorted[i + 1];
    const seg: RichSegment = { text: value.text.slice(start, end) };
    for (const r of ranges) {
      if (r.start <= start && r.end >= end) {
        if (r.color) seg.color = r.color;
        if (r.decorate) seg.decorate = true;
      }
    }
    const prev = out[out.length - 1];
    if (prev && prev.color === seg.color && prev.decorate === seg.decorate) {
      prev.text += seg.text;
    } else {
      out.push(seg);
    }
  }
  return out;
}

/** Apply (or clear) a style over a selection range, splitting existing ranges. */
export function applyRange(
  value: RichText,
  start: number,
  end: number,
  style: { color?: string | null; decorate?: boolean | null },
): RichText {
  const len = value.text.length;
  const a = Math.max(0, Math.min(len, Math.min(start, end)));
  const b = Math.max(0, Math.min(len, Math.max(start, end)));
  if (a === b) return value;

  const isClearing = style.color === null || style.decorate === null;
  const next: StyledRange[] = [];

  for (const r of value.ranges) {
    if (r.end <= a || r.start >= b) {
      next.push(r);
      continue;
    }
    if (r.start < a) next.push({ ...r, end: a });
    if (r.end > b) next.push({ ...r, start: b });
  }

  if (!isClearing) {
    const merged: StyledRange = { start: a, end: b };
    for (const r of value.ranges) {
      if (r.start <= a && r.end >= b) {
        if (r.color) merged.color = r.color;
        if (r.decorate) merged.decorate = true;
      }
    }
    if (style.color !== undefined) {
      if (style.color === null) delete merged.color;
      else merged.color = style.color;
    }
    if (style.decorate !== undefined) {
      if (style.decorate === null) delete merged.decorate;
      else merged.decorate = style.decorate;
    }
    if (merged.color || merged.decorate) next.push(merged);
  }

  return { text: value.text, ranges: next };
}

const linkSchema = z.object({ label: z.string(), href: z.string() });

const featureSchema = z.object({
  number: z.string(),
  title: z.string(),
  description: z.string(),
  icon: z.enum(["users", "compass", "graduation-cap"]),
});

const posterSchema = z.object({
  image: imageRefSchema,
  caption: z.string(),
});

const stepSchema = z.object({
  number: z.string(),
  title: z.string(),
  text: z.string(),
});

/** The columns that always exist on `registrations`. Everything else lives in `answers`. */
export const CORE_COLUMNS = [
  "full_name",
  "nickname",
  "gender",
  "whatsapp",
  "department",
  "faculty",
  "current_level",
  "hostel_address",
  "expectations",
  "referral_source",
  "told_friend",
] as const;

export type CoreColumn = (typeof CORE_COLUMNS)[number];

export function isCoreColumn(id: string): id is CoreColumn {
  return (CORE_COLUMNS as readonly string[]).includes(id);
}

/**
 * One dynamic form question. `id` matches a real column for core fields;
 * custom fields use a stable id and are stored inside `registrations.answers`.
 */
export const formFieldSchema = z.object({
  id: z.string().min(1).regex(/^[a-z0-9_]+$/),
  type: z.enum(["text", "textarea", "tel", "select", "radio", "checkbox"]),
  label: z.string().min(1),
  placeholder: z.string().default(""),
  hint: z.string().default(""),
  options: z.array(z.string()).default([]),
  required: z.boolean().default(true),
  width: z.enum(["full", "half"]).default("full"),
});

export type FormFieldDef = z.infer<typeof formFieldSchema>;

const formCopySchema = z.object({
  tag: z.string(),
  title: z.string(),
  subtitle: z.string(),
  requiredNote: z.string(),
  legend: z.string(),
  fields: z.array(formFieldSchema),
  consentLabel: z.string(),
  privacyNote: z.string(),
  submitLabel: z.string(),
  bottomText: z.string(),
});

export const siteContentSchema = z.object({
  seo: z.object({
    title: z.string(),
    description: z.string(),
    ogTitle: z.string(),
    ogDescription: z.string(),
    ogImage: imageRefSchema,
    favicon: imageRefSchema,
    twitterCard: z.enum(["summary", "summary_large_image"]),
  }),
  nav: z.object({
    brandMain: z.string(),
    brandEdition: z.string(),
    brandCaption: z.string(),
    links: z.array(linkSchema).length(3),
    ctaLabel: z.string(),
    menuLabel: z.string(),
  }),
  hero: z.object({
    eyebrow: z.string(),
    heading: richTextSchema,
    edition: z.string(),
    subtitle: z.string(),
    paragraph: z.string(),
    primaryCta: z.string(),
    secondaryCta: z.string(),
    footnoteLine1: z.string(),
    footnoteLine2: z.string(),
    stickerLines: z.tuple([z.string(), z.string(), z.string()]),
    artCaption: z.string(),
    image: imageRefSchema,
  }),
  ticker: z.array(richTextSchema),
  about: z.object({
    eyebrow: z.string(),
    headingLines: z.tuple([z.string(), z.string()]),
    paragraph: z.string(),
    features: z.array(featureSchema).length(3),
  }),
  gallery: z.object({
    eyebrow: z.string(),
    headingLines: z.tuple([z.string(), z.string()]),
    paragraphLine1: z.string(),
    paragraphLine2: z.string(),
    note: z.string(),
    posters: z.array(posterSchema),
  }),
  registration: z.object({
    eyebrow: z.string(),
    heading: richTextSchema,
    paragraph: z.string(),
    steps: z.array(stepSchema).length(3),
    privacyText: z.string(),
    doodleLine1: z.string(),
    doodleLine2: z.string(),
    form: formCopySchema,
    whatsappUrl: z.string(),
  }),
  closing: z.object({
    eyebrow: z.string(),
    headingLine1: z.string(),
    headingLine2: z.string(),
    emphasis: z.string(),
    ctaLabel: z.string(),
  }),
  footer: z.object({
    brandMain: z.string(),
    brandEdition: z.string(),
    line1: z.string(),
    line2: z.string(),
    backToTopLabel: z.string(),
  }),
});

export type SiteContent = z.infer<typeof siteContentSchema>;
export type Poster = z.infer<typeof posterSchema>;
export type Feature = z.infer<typeof featureSchema>;

/** A single event edition ("FYF 4.0"). */
export type EventEdition = {
  id: string;
  slug: string;
  name: string;
  isLive: boolean;
  published: SiteContent;
  draft: SiteContent;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

/** One registration submission as stored in the database. */
export type Registration = {
  id: string;
  event_id: string;
  full_name: string;
  nickname: string;
  gender: string;
  whatsapp: string;
  department: string;
  faculty: string;
  current_level: string;
  hostel_address: string;
  expectations: string;
  referral_source: string;
  told_friend: string;
  consent: boolean;
  answers: Record<string, unknown>;
  submitted_at: string;
  reviewed_at: string | null;
  notes: string | null;
};
