import type { EventEdition, Registration, SiteContent } from "@/content/schema";
import { seedContent } from "@/content/seed";
import { mergeContent, slugify, type RegistrationInput } from "./content";
import { createAdminSupabase } from "./supabase";
import type { ContentStore, CreateEditionInput } from "./store";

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
    published: mergeContent(row.published),
    draft: mergeContent(row.draft),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
}

export const supabaseStore: ContentStore = {
  async listEditions() {
    const db = createAdminSupabase();
    const { data, error } = await db
      .from("events")
      .select("*")
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data as EventRow[]).map(mapEvent);
  },

  async getEdition(id) {
    const db = createAdminSupabase();
    const { data, error } = await db.from("events").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapEvent(data as EventRow) : null;
  },

  async getLiveEdition() {
    const db = createAdminSupabase();
    const { data, error } = await db
      .from("events")
      .select("*")
      .eq("is_live", true)
      .limit(1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (data) return mapEvent(data as EventRow);

    // First run: no editions at all -> seed one from the bundled content.
    const { count, error: countError } = await db
      .from("events")
      .select("id", { count: "exact", head: true });
    if (countError) throw new Error(countError.message);
    if ((count ?? 0) > 0) return null;

    const now = new Date().toISOString();
    const { data: inserted, error: insertError } = await db
      .from("events")
      .insert({
        slug: "fyf-4-0",
        name: "FYF 4.0",
        is_live: true,
        published: seedContent,
        draft: seedContent,
        published_at: now,
      })
      .select("*")
      .single();
    if (insertError) throw new Error(insertError.message);
    return mapEvent(inserted as EventRow);
  },

  async saveDraft(id, draft) {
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

  async publish(id) {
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

  async createEdition(input: CreateEditionInput) {
    const db = createAdminSupabase();
    const editions = await this.listEditions();
    const source =
      editions.find((e) => e.id === input.cloneFromId) ??
      editions.find((e) => e.isLive) ??
      editions[0];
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
        published: source?.published ?? seedContent,
        draft: source?.draft ?? seedContent,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapEvent(data as EventRow);
  },

  async addRegistration(eventId, input: RegistrationInput) {
    const db = createAdminSupabase();
    let resolved = eventId;
    if (!resolved) {
      const { data } = await db.from("events").select("id").eq("is_live", true).limit(1).maybeSingle();
      resolved = (data as { id: string } | null)?.id ?? null;
    }
    if (!resolved) throw new Error("No live edition to register for");
    const { error } = await db.from("registrations").insert({
      event_id: resolved,
      full_name: input.full_name,
      nickname: input.nickname,
      gender: input.gender,
      whatsapp: input.whatsapp,
      department: input.department,
      faculty: input.faculty,
      current_level: input.current_level,
      hostel_address: input.hostel_address,
      expectations: input.expectations,
      referral_source: input.referral_source,
      told_friend: input.told_friend,
      consent: input.consent,
    });
    if (error) throw new Error(error.message);
  },

  async listRegistrations(eventId) {
    const db = createAdminSupabase();
    let query = db.from("registrations").select("*").order("submitted_at", { ascending: false });
    if (eventId) query = query.eq("event_id", eventId);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data as Registration[];
  },
};
