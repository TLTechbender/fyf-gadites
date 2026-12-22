import type { EventEdition, Registration, SiteContent } from "@/content/schema";
import type { RegistrationInput } from "./content";
import { isSupabaseServerConfigured } from "./supabase";
import { fileStore } from "./file-store";
import { supabaseStore } from "./supabase-store";

export type CreateEditionInput = { name: string; cloneFromId?: string };

/**
 * Everything the app needs from persistence. Two implementations:
 * Supabase (production) and a local JSON file store (demo/dev without keys).
 */
export interface ContentStore {
  listEditions(): Promise<EventEdition[]>;
  getEdition(id: string): Promise<EventEdition | null>;
  getLiveEdition(): Promise<EventEdition | null>;
  saveDraft(id: string, draft: SiteContent): Promise<EventEdition>;
  publish(id: string): Promise<EventEdition>;
  createEdition(input: CreateEditionInput): Promise<EventEdition>;
  addRegistration(eventId: string | null, input: RegistrationInput): Promise<void>;
  listRegistrations(eventId?: string): Promise<Registration[]>;
}

export function getStore(): ContentStore {
  return isSupabaseServerConfigured() ? supabaseStore : fileStore;
}

export function isDemoStore(): boolean {
  return !isSupabaseServerConfigured();
}
