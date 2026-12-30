import type { Tables } from "./database.types";
import type { SiteContent } from "@/shared/content/siteContentSchema";

/** Deep-override generated DB column types (e.g. Json JSONB fields) with precise app types. */
export type MergeDeep<A, B> = {
  [K in keyof A | keyof B]: K extends keyof B
    ? K extends keyof A
      ? A[K] extends Record<string, unknown>
        ? B[K] extends Record<string, unknown>
          ? MergeDeep<A[K], B[K]>
          : B[K]
        : B[K]
      : B[K]
    : K extends keyof A
      ? A[K]
      : never;
};

export type EventRow = MergeDeep<
  Tables<"events">,
  { draft: SiteContent; published: SiteContent }
>;

export type RegistrationRow = MergeDeep<
  Tables<"registrations">,
  { answers: Record<string, string | boolean> }
>;

/** A single event edition ("FYF 4.0"), derived from generated DB types. */
export type EventEdition = {
  id: EventRow["id"];
  slug: EventRow["slug"];
  name: EventRow["name"];
  isLive: EventRow["is_live"];
  published: EventRow["published"];
  draft: EventRow["draft"];
  createdAt: EventRow["created_at"];
  updatedAt: EventRow["updated_at"];
  publishedAt: EventRow["published_at"];
};

/** One registration submission, derived from generated DB types. */
export type Registration = {
  id: RegistrationRow["id"];
  event_id: RegistrationRow["event_id"];
  consent: RegistrationRow["consent"];
  answers: RegistrationRow["answers"];
  submitted_at: RegistrationRow["submitted_at"];
  reviewed_at: RegistrationRow["reviewed_at"];
  notes: RegistrationRow["notes"];
};
