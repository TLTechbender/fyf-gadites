import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { EventEdition, Registration, SiteContent } from "@/content/schema";
import { seedContent } from "@/content/seed";
import { slugify, type RegistrationInput } from "./content";
import type { ContentStore, CreateEditionInput } from "./store";

/**
 * Local JSON persistence used when Supabase is not configured.
 * Great for development and demos; not meant for serverless production.
 */
const DIR = path.join(process.cwd(), ".data");
const EVENTS_FILE = path.join(DIR, "events.json");
const REGISTRATIONS_FILE = path.join(DIR, "registrations.json");

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, data: unknown): Promise<void> {
  await fs.mkdir(DIR, { recursive: true });
  await fs.writeFile(file, JSON.stringify(data, null, 2), "utf8");
}

function newEdition(name: string, content: SiteContent): EventEdition {
  const now = new Date().toISOString();
  return {
    id: randomUUID(),
    slug: slugify(name),
    name,
    isLive: true,
    published: content,
    draft: content,
    createdAt: now,
    updatedAt: now,
    publishedAt: now,
  };
}

async function readEvents(): Promise<EventEdition[]> {
  const events = await readJson<EventEdition[]>(EVENTS_FILE, []);
  if (events.length === 0) {
    const seeded = [newEdition("FYF 4.0", seedContent)];
    await writeJson(EVENTS_FILE, seeded);
    return seeded;
  }
  return events;
}

async function readRegistrations(): Promise<Registration[]> {
  return readJson<Registration[]>(REGISTRATIONS_FILE, []);
}

function uniqueSlug(base: string, taken: string[]): string {
  if (!taken.includes(base)) return base;
  let i = 2;
  while (taken.includes(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}

export const fileStore: ContentStore = {
  async listEditions() {
    return (await readEvents()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async getEdition(id) {
    return (await readEvents()).find((e) => e.id === id) ?? null;
  },

  async getLiveEdition() {
    const events = await readEvents();
    return events.find((e) => e.isLive) ?? null;
  },

  async saveDraft(id, draft) {
    const events = await readEvents();
    const index = events.findIndex((e) => e.id === id);
    if (index === -1) throw new Error("Edition not found");
    events[index] = { ...events[index], draft, updatedAt: new Date().toISOString() };
    await writeJson(EVENTS_FILE, events);
    return events[index];
  },

  async publish(id) {
    const events = await readEvents();
    const index = events.findIndex((e) => e.id === id);
    if (index === -1) throw new Error("Edition not found");
    const now = new Date().toISOString();
    const target = events[index];
    const updated = events.map((e) => ({
      ...e,
      isLive: e.id === id,
      ...(e.id === id
        ? { published: target.draft, publishedAt: now, updatedAt: now }
        : {}),
    }));
    await writeJson(EVENTS_FILE, updated);
    return updated[index];
  },

  async createEdition(input: CreateEditionInput) {
    const events = await readEvents();
    const source =
      events.find((e) => e.id === input.cloneFromId) ??
      events.find((e) => e.isLive) ??
      events[0];
    const now = new Date().toISOString();
    const edition: EventEdition = {
      id: randomUUID(),
      slug: uniqueSlug(slugify(input.name), events.map((e) => e.slug)),
      name: input.name,
      isLive: false,
      published: source?.published ?? seedContent,
      draft: source?.draft ?? seedContent,
      createdAt: now,
      updatedAt: now,
      publishedAt: null,
    };
    await writeJson(EVENTS_FILE, [...events, edition]);
    return edition;
  },

  async addRegistration(eventId, input: RegistrationInput) {
    const registrations = await readRegistrations();
    const events = await readEvents();
    const resolvedEventId = eventId ?? events.find((e) => e.isLive)?.id ?? events[0]?.id;
    if (!resolvedEventId) throw new Error("No edition exists yet");
    registrations.push({
      ...input,
      id: randomUUID(),
      event_id: resolvedEventId,
      submitted_at: new Date().toISOString(),
      reviewed_at: null,
      notes: null,
    });
    await writeJson(REGISTRATIONS_FILE, registrations);
  },

  async listRegistrations(eventId) {
    const registrations = await readRegistrations();
    return registrations
      .filter((r) => !eventId || r.event_id === eventId)
      .sort((a, b) => b.submitted_at.localeCompare(a.submitted_at));
  },
};
