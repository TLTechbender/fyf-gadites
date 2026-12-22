export type FieldType = "text" | "textarea" | "lines" | "select" | "image";

export type FieldDef = {
  path: string;
  label: string;
  type?: FieldType;
  options?: string[];
};

export type FieldGroup = {
  id: string;
  title: string;
  /** data-field prefix used to scroll the preview to this section */
  anchor?: string;
  fields: FieldDef[];
};

const text = (path: string, label: string): FieldDef => ({ path, label });
const area = (path: string, label: string): FieldDef => ({ path, label, type: "textarea" });
const image = (path: string, label: string): FieldDef => ({ path, label, type: "image" });
const lines = (path: string, label: string): FieldDef => ({ path, label, type: "lines" });

const flyerFields = Array.from({ length: 5 }, (_, i) => [
  image(`gallery.flyers.${i}.image`, `Flyer ${i + 1} image`),
  text(`gallery.flyers.${i}.caption`, `Flyer ${i + 1} caption`),
]);

const featureFields = Array.from({ length: 3 }, (_, i) => [
  text(`about.features.${i}.number`, `Feature ${i + 1} number`),
  text(`about.features.${i}.title`, `Feature ${i + 1} title`),
  area(`about.features.${i}.description`, `Feature ${i + 1} description`),
]);

const stepFields = Array.from({ length: 3 }, (_, i) => [
  text(`registration.steps.${i}.number`, `Step ${i + 1} number`),
  text(`registration.steps.${i}.title`, `Step ${i + 1} title`),
  text(`registration.steps.${i}.text`, `Step ${i + 1} text`),
]);

const formLabels: Record<string, string> = {
  fullName: "Full name",
  nickname: "Nickname",
  gender: "Gender",
  whatsapp: "WhatsApp number",
  department: "Department",
  faculty: "Faculty",
  currentLevel: "Current level",
  hostelAddress: "Hostel address",
  expectations: "Expectations",
  referralSource: "How they heard about us",
  toldFriend: "Told a friend",
  consent: "Consent checkbox",
};

const formPlaceholders: Record<string, string> = {
  fullName: "Full name",
  nickname: "Nickname",
  gender: "Gender",
  whatsapp: "WhatsApp number",
  department: "Department",
  faculty: "Faculty",
  currentLevel: "Current level",
  hostelAddress: "Hostel address",
  expectations: "Expectations",
  referralSource: "Referral source",
};

export const fieldGroups: FieldGroup[] = [
  {
    id: "seo",
    title: "SEO & sharing",
    fields: [
      text("seo.title", "Page title"),
      area("seo.description", "Meta description"),
      text("seo.ogTitle", "Social share title"),
      area("seo.ogDescription", "Social share description"),
      image("seo.ogImage", "Social share image"),
      image("seo.favicon", "Favicon"),
      { path: "seo.twitterCard", label: "Twitter card type", type: "select", options: ["summary", "summary_large_image"] },
    ],
  },
  {
    id: "nav",
    title: "Header & navigation",
    anchor: "nav",
    fields: [
      text("nav.brandMain", "Brand name"),
      text("nav.brandEdition", "Edition badge"),
      text("nav.brandCaption", "Brand caption"),
      text("nav.links.0.label", "Nav link 1"),
      text("nav.links.1.label", "Nav link 2"),
      text("nav.links.2.label", "Nav link 3"),
      text("nav.ctaLabel", "Header button label"),
      text("nav.menuLabel", "Mobile menu label"),
    ],
  },
  {
    id: "hero",
    title: "Hero",
    anchor: "hero",
    fields: [
      text("hero.eyebrow", "Eyebrow"),
      text("hero.headingLines.0", "Headline line 1"),
      text("hero.headingLines.1", "Headline line 2"),
      text("hero.headingLines.2", "Headline line 3"),
      text("hero.edition", "Edition badge"),
      text("hero.subtitle", "Subtitle"),
      area("hero.paragraph", "Intro paragraph"),
      text("hero.primaryCta", "Primary button"),
      text("hero.secondaryCta", "Secondary link"),
      text("hero.footnoteLine1", "Footnote line 1"),
      text("hero.footnoteLine2", "Footnote line 2 (bold)"),
      text("hero.stickerLines.0", "Sticker line 1"),
      text("hero.stickerLines.1", "Sticker line 2"),
      text("hero.stickerLines.2", "Sticker line 3 (bold)"),
      text("hero.artCaption", "Art caption"),
      image("hero.image", "Hero image"),
    ],
  },
  {
    id: "ticker",
    title: "Ticker",
    fields: Array.from({ length: 4 }, (_, i) => text(`ticker.${i}`, `Ticker item ${i + 1}`)),
  },
  {
    id: "about",
    title: "About",
    anchor: "about",
    fields: [
      text("about.eyebrow", "Eyebrow"),
      text("about.headingLines.0", "Heading line 1"),
      text("about.headingLines.1", "Heading line 2"),
      area("about.paragraph", "Paragraph"),
      ...featureFields.flat(),
    ],
  },
  {
    id: "gallery",
    title: "Gallery",
    anchor: "gallery",
    fields: [
      text("gallery.eyebrow", "Eyebrow"),
      text("gallery.headingLines.0", "Heading line 1"),
      text("gallery.headingLines.1", "Heading line 2"),
      text("gallery.paragraphLine1", "Paragraph line 1"),
      text("gallery.paragraphLine2", "Paragraph line 2"),
      text("gallery.note", "Note under the gallery"),
      ...flyerFields.flat(),
    ],
  },
  {
    id: "registration",
    title: "Registration & form",
    anchor: "registration",
    fields: [
      text("registration.eyebrow", "Eyebrow"),
      text("registration.headingLines.0", "Heading line 1"),
      text("registration.headingLines.1", "Heading line 2"),
      text("registration.headingLines.2", "Heading line 3"),
      text("registration.headingAccent", "Heading accent word"),
      area("registration.paragraph", "Intro paragraph"),
      ...stepFields.flat(),
      area("registration.privacyText", "Privacy aside"),
      text("registration.doodleLine1", "Doodle line 1"),
      text("registration.doodleLine2", "Doodle line 2"),
      text("registration.form.tag", "Form tag"),
      text("registration.form.title", "Form title"),
      text("registration.form.subtitle", "Form subtitle"),
      text("registration.form.legend", "Form legend (screen readers)"),
      ...Object.entries(formLabels).map(([key, label]) =>
        text(`registration.form.labels.${key}`, `Label: ${label}`),
      ),
      ...Object.entries(formPlaceholders).map(([key, label]) =>
        text(`registration.form.placeholders.${key}`, `Placeholder: ${label}`),
      ),
      text("registration.form.hints.whatsapp", "Hint: WhatsApp"),
      area("registration.form.hints.hostelAddress", "Hint: hostel address"),
      lines("registration.form.options.gender", "Options: gender"),
      lines("registration.form.options.currentLevel", "Options: current level"),
      lines("registration.form.options.referralSource", "Options: referral source"),
      lines("registration.form.options.toldFriend", "Options: told a friend"),
      area("registration.form.privacyNote", "Privacy note"),
      area("registration.form.consentLabel", "Consent label"),
      text("registration.form.submitLabel", "Submit button"),
      text("registration.form.bottomText", "Text under the button"),
      text("registration.whatsappUrl", "WhatsApp group URL after submitting"),
    ],
  },
  {
    id: "closing",
    title: "Closing",
    anchor: "closing",
    fields: [
      text("closing.eyebrow", "Eyebrow"),
      text("closing.headingLine1", "Heading line 1"),
      text("closing.headingLine2", "Heading line 2"),
      text("closing.emphasis", "Emphasized word"),
      text("closing.ctaLabel", "Button label"),
    ],
  },
  {
    id: "footer",
    title: "Footer",
    anchor: "footer",
    fields: [
      text("footer.brandMain", "Brand name"),
      text("footer.brandEdition", "Edition badge"),
      text("footer.line1", "Line 1"),
      text("footer.line2", "Line 2"),
      text("footer.backToTopLabel", "Back to top label"),
    ],
  },
];
