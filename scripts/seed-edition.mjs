#!/usr/bin/env node
/**
 * Seed one FYF edition in Supabase with valid SiteContent JSONB.
 *
 *   npm run seed:edition
 *   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run seed:edition
 *
 * Flags: --slug=fyf-4-0 --name="FYF 4.0" --inactive --force --from=./content.json
 */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { siteContentSchema } from "../src/shared/content/siteContentSchema.ts";
import { starterContent } from "./starterContent.mjs";

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const found = argv.find((a) => a.startsWith(`--${name}=`));
  return found ? found.slice(name.length + 3) : fallback;
};

const slug = flag("slug", "fyf-4-0");
const name = flag("name", "FYF 4.0");
const isLive = !argv.includes("--inactive");
const force = argv.includes("--force");
const from = flag("from", null);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
if (!url || !key) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY",
  );
  process.exit(1);
}

const content = siteContentSchema.parse(
  from ? JSON.parse(readFileSync(from, "utf8")) : starterContent,
);

const db = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data: existing, error: readError } = await db
  .from("events")
  .select("id,slug,is_live")
  .eq("slug", slug)
  .maybeSingle();
if (readError) {
  console.error(`Could not check editions: ${readError.message}`);
  process.exit(1);
}
if (existing && !force) {
  console.log(
    `Edition "${slug}" already exists (${existing.id}); pass --force to overwrite published/draft.`,
  );
  process.exit(0);
}

if (isLive) {
  const { error: unsetError } = await db
    .from("events")
    .update({ is_live: false })
    .eq("is_live", true);
  if (unsetError) {
    console.error(
      `Could not unset current live edition: ${unsetError.message}`,
    );
    process.exit(1);
  }
}

const payload = {
  slug,
  name,
  is_live: isLive,
  published: content,
  draft: content,
};
const { data, error } = existing
  ? await db
      .from("events")
      .update(payload)
      .eq("id", existing.id)
      .select("*")
      .single()
  : await db.from("events").insert(payload).select("*").single();
if (error) {
  console.error(`Could not seed edition: ${error.message}`);
  process.exit(1);
}
console.log(`Seeded ${data.name} (${data.id}) is_live=${data.is_live}`);
