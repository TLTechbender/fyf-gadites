# FYF 4.0 — Gadites UI

My guy Adekuoroye texted me like "Hey bro, what's good, can you get back in the kitchen?". I asked
what was on the menu, he pointed me at the FYF registration site, and the brief
was simple to say and annoying to do:

- clone it down to the last pixel,
- swap the text and the pictures, finna send you the content later

---

## The problem I was actually solving

In my mind, I was like Hell no, ain't know way I'm editing text, been there done that, so the go to move was to use a CMS, but the CMS wasn't the hard part. The **handoff** was.

From experience, clients don't enjoy Sanity's dark UI. They don't want to learn a
platform, remember to hit save, or toggle between a studio and the actual site
just to change one line of copy. They think in terms of _"the thing on the
screen"_, not documents, schemas and publishing workflows. Give them a CMS and
they either don't use it, or they call you to help dem do the thing you didnt
want to do in the first place.

So the constraint became:

> **Content is king. Layout is locked.**

They can change every word and every picture. They cannot break the design.
Those are different problems, and I treated them separately.

And real talk: being a frontend guy has humbled me. I've been on the other side
of handoff — the client sending "can you add this picture", "tweak this text",
"add one more field" long after the site went live. I hate seeing them after
handoff. So this is deliberate overengineering: not because it's cool, but so
after this ships, they're happy and I don't get the 11pm messages. Every editable
surface here is a boundary I drew once, in code, instead of answering tickets
forever.

## Not rebuilding Squarespace/Wordpress

This is deliberately **not** a page builder. No drag-and-drop, no adding
sections, no reordering cards, no rich-text toolbar.

What is fixed: section order, typography, spacing, icons and responsive
behaviour. What is editable: every text node (with selection-based colour or a
fixed highlight), every image, SEO metadata, favicon, ticker items, gallery
posters, the registration form's questions and ordering, and the WhatsApp
redirect after submission.

Why so strict? Because Adekuoroye asked for a faithful clone of a design that
already works. If we let someone paste 400 words into a headline, the clone is
dead. Inline text allows only colour or one fixed highlight mark — no font size,
no bold/italic freedom, no pasted HTML. That's not a limitation for the sake of
it; it's the thing protecting the pixel parity.

## Why Next.js, when I'd have loved a React SPA

A React SPA would have been the fun, simple answer. Vite, React Router, one
bundle, ship it. But two things made me pick Next.js:

1. **SEO is a first-class requirement here.** The client edits meta title,
   description, og:image and twitter card, and those changes need to be visible
   to crawlers — not injected after hydration. Server-rendered metadata plus
   `revalidatePath("/")` on publish means what they publish is what Google sees.
2. **Supabase has a client SDK, true — but I didn't want the browser owning
   writes.** Registration intake, draft saves, image uploads and publishing all
   go through server routes where I can validate with Zod, check the honeypot,
   rate-limit, and use the service-role key safely. The browser gets a typed
   `apiFetch` and nothing more. That's the "sexiness with Supabase sha" — real
   auth, RLS, and a clean boundary, not just a hosted database.

Would I still pick it? Yes. Would I change parts of it? Also yes — see below.

## The stack _(subject to change sha)_

| Piece       | Choice                                        | Why                                                  |
| ----------- | --------------------------------------------- | ---------------------------------------------------- |
| Framework   | Next.js (App Router), TypeScript              | SSR metadata, route handlers, on-demand revalidation |
| UI          | React + Lucide icons                          | Same icon language as the original site              |
| Backend     | Supabase — Postgres, Auth, Storage            | One vendor for content, people and images            |
| Data model  | `events`, `registrations`, `admin_users`      | Multi-edition from day one                           |
| Content     | `published` + `draft` JSONB per edition       | Safe editing, explicit publish                       |
| Validation  | Zod + React Hook Form                         | Shared schema across routes, content and form        |
| Client data | TanStack Query                                | Caching, retries, one hook per operation             |
| Styling     | Original compiled Tailwind v4.3.3 CSS, pruned | Pixel parity first, then trimmed 69 KB → 25 KB       |
| Hosting     | Vercel; Supabase for data                     | Env vars keep dev and prod separate                  |

Local Supabase CLI is set up (lean stack + migrations + generated `.env.local`).

## How it fits together

One component renders both the public site and the admin preview:

```
<LandingPage content={...} />
   ├── /                        → published content, server-rendered SEO
   └── /preview  (iframe)       → draft content, edit handles switched on
```

- **Visual mode:** the preview _is_ the page. Double-click a text block to edit
  in place; select a portion and use the floating toolbar to colour it (hero,
  ticker) or apply the fixed blue + highlight decoration (registration heading).
  Click an image for an Upload / Replace card, delete or add gallery posters,
  add/remove ticker items, and open **Site settings** or **Form fields**. Edits
  travel back over `postMessage`, autosave to `events.draft`, and never touch the
  live site.
- **Fields mode:** a grouped, searchable list of every value — including the
  ones with no on-page surface (SEO, favicon, WhatsApp URL). The Form fields
  builder is shared with Visual mode, so both agree.
- **Dynamic form, zero migrations:** the 11 core questions map to real columns
  in `registrations`; any question the client adds lives in one `answers jsonb`
  column keyed by a stable field id. Adding a question after registrations exist
  requires no `ALTER TABLE` and no backfill — earlier rows simply show `—`.
  Validation is generated from the field list on both client and server.
- **Publish:** copies draft → published, flips `is_live`, revalidates `/`.
- **Editions:** "New edition" clones the current one; FYF 5.0 can be prepared
  while FYF 4.0 stays live, and old registrations remain tagged to their event.
- **Submissions:** filter by edition, search, detail drawer (core + custom
  answers), CSV export merging core columns and custom answers.
- **Gallery:** clicking a poster opens a themed lightbox with Download (via an
  allowlisted server proxy so cross-origin Supabase Storage works), Open in new
  tab, and prev/next arrows.
- **API hygiene:** every route is wrapped in `catchAsync`, throws `AppError`, and
  returns `{ success, data }` or `{ success: false, error }`. The client unwraps
  the same types via `apiFetch`. One envelope, everywhere.

Pixel parity wasn't eyeballed: I reused the original stylesheet and compared
computed styles element by element against the live site — 29 selectors, ~20
properties each, zero mismatches.

## What I deliberately did _not_ build

- No page builder, no drag-and-drop, no rich-text toolbar.
- No multiple admin roles — seeded admins, one job.
- No adding/removing sections, no arbitrary layout or CSS overrides.
- No inline editing on phones: Visual mode shows a friendly "find a bigger
  screen" overlay; Fields, Submissions and Publish still work on mobile. The
  public site itself is fully responsive.

## Inspiration

This direction was heavily inspired by **[@Lambdola](https://github.com/Lambdola)**
— from one very lit WhatsApp status. The idea that stuck was: don't make the
client stress and as a consequence stress you more: make the tool feel like the thing they're already looking
at. Double-click the page, type, click an image, upload. No mental translation.

## Setup with Supabase

Supabase is required — there is no local file-store or demo login.

### Local development (recommended)

```bash
npm install
npm run db:start        # starts lean local Supabase (Postgres, Auth, Storage)
npm run db:reset        # applies supabase/migrations/
npm run env:local       # writes .env.local from `supabase status -o json`
npm run setup           # seeds the admin user in local GoTrue
npm run dev
```

Sign in at http://localhost:3000/admin with `admin@fyf.local` / `fyf-local-admin`
(or the `ADMIN_EMAIL` / `ADMIN_PASSWORD` you set before `npm run setup`).

### Cloud / production project

1. Create a project at https://supabase.com/dashboard.
2. Run `supabase/schema.sql` in the SQL editor (events, registrations,
   admin_users, RLS, triggers, and the `site-assets` storage bucket).
3. Copy `.env.example` to `.env.local` and fill in the Supabase URL, anon key,
   service-role key, and the admin email/password you want to seed.
4. Run `npm run setup` to create the admin user and link it.
5. `npm run dev` and sign in at `/admin/login` with your seeded credentials.

The first request seeds the FYF 4.0 edition with the bundled content.

### Environment variables

| Variable                         | Purpose                               |
| -------------------------------- | ------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`       | Supabase project URL                  |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`  | Auth (sign-in)                        |
| `SUPABASE_SERVICE_ROLE_KEY`      | Server-only writes; never expose      |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeded admin, used by `npm run setup` |
| `NEXT_PUBLIC_SITE_URL`           | Canonical site URL                    |

### Scripts

| Script                            | Does                                                             |
| --------------------------------- | ---------------------------------------------------------------- |
| `npm run dev` / `build` / `start` | Next.js dev server / production build / serve                    |
| `npm run typecheck`               | `tsc --noEmit`                                                   |
| `npm run setup`                   | Creates the admin auth user + links `admin_users` (needs `.env`) |
| `npm run placeholders`            | Regenerates the placeholder artwork                              |

## Placeholder images

All artwork is a generated placeholder at the original dimensions:

```bash
npm run placeholders
```

## Deployment (Vercel)

1. Push the repo and import it in Vercel.
2. Add the environment variables from the table above.
3. Deploy. `revalidatePath("/")` runs on publish, so content changes appear
   immediately.

## Project structure

```
src/
  app/
    page.tsx                 public page (server-rendered SEO)
    preview/                 draft renderer for the admin iframe
    admin/                   login + protected admin pages
    api/                     registrations, content, uploads, auth
  components/
    landing/                 the public page sections (shared with preview)
    admin/                   editor UI
  content/                   content schema + seed
  lib/                       store, Supabase, auth, API helpers, CSV, validation
  styles/                    original site CSS + admin theme
  types/                     shared API contract
supabase/schema.sql          database, RLS and storage setup
scripts/                     setup,placeholder generation
```
