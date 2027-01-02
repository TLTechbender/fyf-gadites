#!/usr/bin/env node
/**
 * One-time Supabase setup: creates the admin auth user, links it in
 * admin_users, and makes sure the site-assets bucket exists.
 *
 *   1. Fill .env from .env.example
 *   2. Run supabase/schema.sql in the Supabase SQL editor
 *   3. npm run setup
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env",
  );
  process.exit(1);
}
if (!email || !password) {
  console.error("Missing ADMIN_EMAIL or ADMIN_PASSWORD in .env");
  process.exit(1);
}

const db = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

let userId;
const { data: created, error: createError } = await db.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
});

if (created?.user) {
  userId = created.user.id;
  console.log(`Created admin user ${email}`);
} else if (createError) {
  // Likely already exists: look it up.
  const { data: list, error: listError } = await db.auth.admin.listUsers();
  if (listError) {
    console.error("Could not create or find the user:", createError.message);
    process.exit(1);
  }
  const existing = list.users.find((u) => u.email === email);
  if (!existing) {
    console.error("User creation failed:", createError.message);
    process.exit(1);
  }
  userId = existing.id;
  console.log(`Admin user ${email} already exists`);
}

const { error: adminError } = await db
  .from("admin_users")
  .upsert({ user_id: userId, email }, { onConflict: "user_id" });
if (adminError) {
  console.error("Could not link admin_users row:", adminError.message);
  process.exit(1);
}
console.log("Linked admin_users row");

const { error: bucketError } = await db.storage.createBucket("site-assets", {
  public: true,
});
if (bucketError && !/already exists/i.test(bucketError.message)) {
  console.error("Bucket error:", bucketError.message);
  process.exit(1);
}
console.log("Storage bucket ready");

console.log(
  "\nDone. Start the app with `npm run dev` and sign in at /admin/login.",
);
