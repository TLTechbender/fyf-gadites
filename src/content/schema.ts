import { z } from "zod";

/**
 * A reference to an uploaded image. `path` is the object path inside the
 * `site-assets` Supabase bucket (empty for bundled placeholder assets).
 */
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

const linkSchema = z.object({ label: z.string(), href: z.string() });

const featureSchema = z.object({
  number: z.string(),
  title: z.string(),
  description: z.string(),
  icon: z.enum(["users", "compass", "graduation-cap"]),
});

const flyerSchema = z.object({
  image: imageRefSchema,
  caption: z.string(),
  href: z.string(),
});

const stepSchema = z.object({
  number: z.string(),
  title: z.string(),
  text: z.string(),
});

const formOptionsSchema = z.object({
  gender: z.array(z.string()).length(2),
  currentLevel: z.array(z.string()).min(1),
  referralSource: z.array(z.string()).min(1),
  toldFriend: z.array(z.string()).length(2),
});

const formCopySchema = z.object({
  tag: z.string(),
  title: z.string(),
  subtitle: z.string(),
  legend: z.string(),
  labels: z.object({
    fullName: z.string(),
    nickname: z.string(),
    gender: z.string(),
    whatsapp: z.string(),
    department: z.string(),
    faculty: z.string(),
    currentLevel: z.string(),
    hostelAddress: z.string(),
    expectations: z.string(),
    referralSource: z.string(),
    toldFriend: z.string(),
    consent: z.string(),
  }),
  placeholders: z.object({
    fullName: z.string(),
    nickname: z.string(),
    gender: z.string(),
    whatsapp: z.string(),
    department: z.string(),
    faculty: z.string(),
    currentLevel: z.string(),
    hostelAddress: z.string(),
    expectations: z.string(),
    referralSource: z.string(),
  }),
  hints: z.object({
    whatsapp: z.string(),
    hostelAddress: z.string(),
  }),
  options: formOptionsSchema,
  privacyNote: z.string(),
  consentLabel: z.string(),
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
    headingLines: z.tuple([z.string(), z.string(), z.string()]),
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
  ticker: z.array(z.string()).length(4),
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
    flyers: z.array(flyerSchema).length(5),
  }),
  registration: z.object({
    eyebrow: z.string(),
    headingLines: z.tuple([z.string(), z.string(), z.string()]),
    headingAccent: z.string(),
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
export type Flyer = z.infer<typeof flyerSchema>;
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
  submitted_at: string;
  reviewed_at: string | null;
  notes: string | null;
};
