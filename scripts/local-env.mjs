#!/usr/bin/env node
/** Writes .env.local from `supabase status -o json` so keys are never pasted by hand. */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const raw = execFileSync("npx", ["supabase", "status", "-o", "json"], {
  encoding: "utf8",
});
const status = JSON.parse(raw.trim());

if (!status.API_URL || !status.SERVICE_ROLE_KEY) {
  console.error(
    "Supabase local stack is not running. Run `npx supabase start` first.",
  );
  process.exit(1);
}

const lines = [
  `NEXT_PUBLIC_SUPABASE_URL=${status.API_URL}`,
  `NEXT_PUBLIC_SUPABASE_ANON_KEY=${status.ANON_KEY ?? status.PUBLISHABLE_KEY}`,
  `SUPABASE_SERVICE_ROLE_KEY=${status.SERVICE_ROLE_KEY}`,
  `ADMIN_EMAIL=${process.env.ADMIN_EMAIL ?? "admin@fyf.local"}`,
  `ADMIN_PASSWORD=${process.env.ADMIN_PASSWORD ?? "fyf-local-admin"}`,
  `NEXT_PUBLIC_SITE_URL=http://localhost:3000`,
];

writeFileSync(".env.local", lines.join("\n") + "\n");
console.log("Wrote .env.local from local Supabase status");
