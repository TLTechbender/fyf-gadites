import { siteContentSchema, type EventEdition, type Registration, type SiteContent } from "@/shared/content/siteContentSchema";
import { CORE_COLUMNS } from "@/shared/content/siteContentSchema";
import { slugify } from "@/shared/lib/contentUtils";
import { createAdminSupabase } from "./supabaseClients";

type EventRow = {
  id: string;
  slug: string;
  name: string;
  is_live: boolean;
  published: unknown;
  draft: unknown;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};

function mapEvent(row: EventRow): EventEdition {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    isLive: row.is_live,
    published: siteContentSchema.parse(row.published),
    draft: siteContentSchema.parse(row.draft),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
}

export type CreateEditionInput = { name: string; cloneFromId?: string };
export type RegistrationInput = Record<string, unknown> & { consent: boolean; answers?: Record<string, unknown> };

/** One store for all server-side Supabase content + registration operations. */
export const store = {
  async listEditions(): Promise<EventEdition[]> {
    const db = createAdminSupabase();
    const { data, error } = await db
      .from("events")
      .select("*")
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data as EventRow[]).map(mapEvent);
  },

  async getEdition(id: string): Promise<EventEdition | null> {
    const db = createAdminSupabase();
    const { data, error } = await db.from("events").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapEvent(data as EventRow) : null;
  },

  async getLiveEdition(): Promise<EventEdition | null> {
    const db = createAdminSupabase();
    const { data, error } = await db
      .from("events")
      .select("*")
      .eq("is_live", true)
      .limit(1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapEvent(data as EventRow) : null;
  },

  async saveDraft(id: string, draft: SiteContent): Promise<EventEdition> {
    const db = createAdminSupabase();
    const { data, error } = await db
      .from("events")
      .update({ draft })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapEvent(data as EventRow);
  },

  async publish(id: string): Promise<EventEdition> {
    const db = createAdminSupabase();
    const { data: target, error: readError } = await db
      .from("events")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (readError) throw new Error(readError.message);
    if (!target) throw new Error("Edition not found");

    const now = new Date().toISOString();
    const { error: unsetError } = await db
      .from("events")
      .update({ is_live: false })
      .eq("is_live", true)
      .neq("id", id);
    if (unsetError) throw new Error(unsetError.message);

    const { data, error } = await db
      .from("events")
      .update({
        published: (target as EventRow).draft,
        is_live: true,
        published_at: now,
      })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapEvent(data as EventRow);
  },

  async createEdition(input: CreateEditionInput): Promise<EventEdition> {
    const db = createAdminSupabase();
    const editions = await this.listEditions();
    const source =
      editions.find((e) => e.id === input.cloneFromId) ??
      editions.find((e) => e.isLive) ??
      editions[0];
    if (!source) throw new Error("No edition exists to clone from.");
    const taken = editions.map((e) => e.slug);
    let slug = slugify(input.name);
    let n = 2;
    while (taken.includes(slug)) slug = `${slugify(input.name)}-${n++}`;

    const { data, error } = await db
      .from("events")
      .insert({
        slug,
        name: input.name,
        is_live: false,
        published: source.published,
        draft: source.draft,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapEvent(data as EventRow);
  },

  async addRegistration(eventId: string | null, input: RegistrationInput): Promise<void> {
    const db = createAdminSupabase();
    let resolved = eventId;
    if (!resolved) {
      const { data } = await db
        .from("events")
        .select("id")
        .eq("is_live", true)
        .limit(1)
        .maybeSingle();
      resolved = (data as { id: string } | null)?.id ?? null;
    }
    if (!resolved) throw new Error("No live edition to register for");
    const core: Record<string, unknown> = {};
    for (const col of CORE_COLUMNS) {
      core[col] = (input as unknown as Record<string, unknown>)[col] ?? "";
    }
    const { error } = await db.from("registrations").insert({
      event_id: resolved,
      ...core,
      consent: input.consent,
      answers: input.answers ?? {},
    });
    if (error) throw new Error(error.message);
  },

  async listRegistrations(eventId?: string): Promise<Registration[]> {
    const db = createAdminSupabase();
    let query = db
      .from("registrations")
      .select("*")
      .order("submitted_at", { ascending: false });
    if (eventId) query = query.eq("event_id", eventId);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data as Registration[];
  },
};
