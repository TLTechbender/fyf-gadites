# FYF — Registration Site & Inline Content Editor

A single-page registration site for **The FYF Trybe (Gadites), University of Ibadan**, paired with a custom admin for editing content directly on the rendered page and managing registrations.

The project is built around one constraint: **content is editable, layout is locked**. Non-developers can update copy, images, SEO metadata, and registration questions without touching code or breaking the design.

---

## Background

The project was commissioned by **Adekuoroye**, who provided the design reference and brief: reproduce the original page faithfully while making its copy and imagery independently maintainable.

The client for this project is a first-class Engineering graduate, so a Markdown-based content workflow with Git edits would have been workable. However, an inline editing model was a significantly better experience for day-to-day content changes.

**Sanity** was evaluated as a conventional CMS option. Past client work had shown two recurring friction points:

- clients often do not want to work inside a separate Studio UI, and
- per-field titles and document structures are difficult to map back to what is actually on screen.

Clients think in terms of the rendered page — the headline, the image, the paragraph — not documents, schemas, and publishing workflows.

That insight came from **Mr Ola ([@Lambdola](https://github.com/Lambdola))**, Whose whatsapp status on a fateful day the final direction: edit the page in place, backed by Supabase, with the preview and the live site rendered from the same components. The result is a small visual editor where text is double-clicked, images are clicked and replaced, and edits are autosaved as a draft until explicitly published.

---

## Design Principle: Content Editable, Layout Locked

This is intentionally **not** a page builder. The layout is fixed in only a few controlled ways.

### Editable

- Every text node on the page, with constrained inline formatting (colour ranges in the hero and ticker, and a fixed blue/highlight treatment for the registration heading).
- Images, including alt text, upload/replace, gallery poster add/remove, and ticker item add/remove.
- SEO metadata (title, description, Open Graph title/description/image, favicon).
- Registration form questions — add, remove, reorder, labels, placeholders, hints, options, required flags, and field width.
- The WhatsApp community redirect URL used after successful registration.

### Fixed or hardcoded

- Section order, typography, spacing, icons, and responsive behaviour.
- No drag-and-drop section building, no arbitrary CSS or layout overrides, and no free-form HTML/rich-text toolbar.
- Consent copy and the honeypot (bot-trap) field are hardcoded and not editable.

The strictness is deliberate. Headlines allow only colour/highlight control, not font-size or pasted HTML, because the reference design depends on pixel-level parity. Unrestricted editing would let a well-intentioned content edit break the layout, and would put the maintenance burden back on the developer.

### Additions compared with the reference site

- **Motion:** reversible `framer-motion` animations (entrances, parallax, sequential ticker pulse, and a subtle hero sparkle) make the page feel more alive. All motion respects `useReducedMotion()`, and no CSS keyframes are used.
- **Link behaviour:** links for the poster gallery open in the same tab by default rather than forcing new tabs.
- **Responsive handling:** the public site is fully responsive. Visual editing is desktop-first; on small screens the editor shows a larger-screen prompt while Fields mode, Submissions, and publishing remain usable.
- **Image optimisation:** a hosted image pipeline (as Sanity would provide) was not used, so raster uploads are converted to **WebP client-side** before upload, with SVG passed through unchanged. A **1.5 MB hard cap** is shared between the UI and `/api/upload` and validated before any request is sent. The cap is intentional: this is a landing page, and heavy images would degrade load performance and layout stability.

---

## Architecture

### Stack

| Layer       | Choice                                        | Notes                                                      |
| ----------- | --------------------------------------------- | ---------------------------------------------------------- |
| Framework   | Next.js 16 (App Router), React 19, TypeScript | Server-rendered metadata, route handlers, revalidation     |
| Styling     | Tailwind CSS v4.3.5                           | Theme tokens in `src/app/globals.css`; no legacy CSS files |
| Motion      | framer-motion                                 | Reversible, reduced-motion aware, no CSS keyframes         |
| Backend     | Supabase — Postgres, Auth, Storage            | Content, admin auth, and uploaded images in one service    |
| Client data | TanStack Query v5                             | Query cache, mutations, optimistic updates                 |
| Validation  | Zod v4 + React Hook Form                      | Shared schemas for API routes, content, and forms          |
| Tooling     | Prettier 3 defaults, Zed format-on-save       | Repo-wide formatting with `.prettierignore` and `.zed/`    |
| Hosting     | Vercel + Supabase                             | Environment-specific configuration in `.env.local`/Vercel  |

### Rendering and editing model

The public page and the admin preview share the same presentation components:

```text
/              -> published content, server-rendered with SEO metadata
/preview       -> draft content rendered in an iframe for admin Visual mode
/admin/*       -> login, content editor, submissions
/api/*         -> server route handlers (content, uploads, registrations, auth)
```

- **Visual mode:** the preview iframe is the page. Double-click text to edit in place, select ranges to apply permitted colour/highlight formatting, click images for the upload/replace card, and manage ticker items, gallery posters, and form fields. Edits cross the iframe boundary through a typed `previewBridge` over `postMessage`.
- **Fields mode:** a grouped, searchable view of every content value, including values with no direct on-page surface (SEO, favicon, WhatsApp URL).
- **Autosave and optimistic updates:** draft edits are debounced (900 ms) and saved through TanStack Query mutations with optimistic cache updates, request cancellation, rollback on failure, and inline retry. Draft state is stored in `events.draft` and never touches the live site until published.
- **Publishing:** copying `draft` to `published` updates the live site immediately and revalidates `/`. Revert restores the previously published content as the draft with a short Undo window. Site-wide unpublish shows the inactive page until an edition is published again.
- **Editions:** creating a new edition clones the current one, allowing the next FYF edition to be prepared while the current one stays live. Registrations remain linked to their edition.

### State management note

TanStack Query is arguably more overkill than a static landing page strictly requires. It is used consistently across the app because it avoids ad-hoc `useEffect` state synchronisation and keeps server cache invalidation, optimistic mutations, and error handling uniform between the public page and the admin.

### Data model

- **`events`** stores one row per edition with `slug`, `name`, `is_live`, `published` (JSONB), and `draft` (JSONB). Both content columns are validated against the shared `siteContentSchema` and normalised before parsing. **At least one seeded edition is required before the site or admin can render.**
- **`registrations`** stores only `event_id`, `answers` (JSONB keyed by stable field IDs), `consent`, `bot_field`, and `submitted_at`. There are no per-question columns, so adding, removing, or reordering form questions requires no database migration. Older submissions simply show empty/`—` values for fields added later.
- **`admin_users`** is an allowlist linked to Supabase Auth users. Admin authentication is intentionally minimal: a single role with password sign-in and server-side session checks.

The Supabase clients use generated database types (`src/shared/lib/database.types.ts`), bridged to the application's JSONB schema types with a runtime deep-merge/schema parse boundary.

### Submissions table

The submissions table is dynamic: columns are derived from published form definitions plus any answer keys observed in historical submissions. The table previews the first four question columns with Edition and Submitted, while the detail drawer shows every answer (including custom fields), consent, and submission time. Search, edition filtering (including debounced `?q=` URL state), and CSV export merge current field labels with stored answers.

This is intentionally flexible, though it has a trade-off: the visible column set can shift between editions, so the table can look unconventional when questions change over time.

### API and security

- Admin routes are protected by Supabase Auth sessions and an `admin_users` allowlist check on the server.
- Registration intake, draft saves, publishing, uploads, and submissions all go through server route handlers that validate input with Zod. The Supabase service-role key is used only on the server and never exposed to the browser.
- Registration includes a honeypot field to deter basic bot submissions.
- Image uploads enforce the shared 1.5 MB limit, accepted MIME types, and WebP conversion client-side before the request.

---

## Tradeoffs and Limitations

### UI and editor

- **Locked layout:** the editor only permits changes on defined surfaces. It cannot restructure sections or invent new layouts. This preserves visual fidelity and prevents broken aspect ratios, at the cost of flexibility.
- **Minimal admin authentication:** single-role Supabase Auth with an allowlist. There is no role-based access control, granular permissions, audit log, or multi-user collaborative editing.
- **Desktop-first visual editing:** the visual iframe editor is not intended for small screens. The public site remains fully responsive, and text fields, submissions, and publishing are usable on mobile.

### Data

- **Seeding is mandatory:** JSONB content is not hardcoded in the app. If `events` is empty, pages cannot render. `npm run seed:edition` populates the starter edition; `--force` overwrites the existing `published` and `draft` content.
- **No migrations for form changes:** dynamic fields are a deliberate feature, but historical rows can show blanks or `—` for fields that did not exist when they were submitted.
- **JSONB validation:** content is only as safe as the schema boundary. Every read and write is parsed through the shared Zod schema; malformed data fails validation rather than silently rendering.
- **Dynamic submissions table:** derived columns are flexible but less conventional than a fixed table schema.

### Platform

- **Vendor coupling:** the app leans heavily on Next.js and Vercel — server components, route handlers, `revalidatePath`, metadata, and hosting conventions. Moving away from Vercel would require replacing those boundaries and deployment configuration.
- **TanStack Start consideration:** TanStack Start was considered because it would reduce vendor lock-in. Next.js was chosen because its server-side model was more familiar and the delivery timeline favoured shipping quickly. TanStack Start would have meant spending additional time learning server-side patterns for a single landing/registration page.

---

## Getting Started

### Prerequisites

- Node.js (a recent version that supports the scripts used here, including `--experimental-strip-types` for the seeder)
- Docker (for local Supabase)
- Supabase CLI (invoked via `npx`, no global install required)
- Python 3 with Pillow, only for regenerating placeholder artwork

### Local development

```bash
npm install
npm run db:start        # starts local Supabase (Postgres, Auth, Storage)
npm run db:reset        # applies supabase/migrations/
npm run env:local       # writes .env.local from `supabase status -o json`
npm run setup           # creates admin auth user + links admin_users + storage bucket
npm run seed:edition    # seeds the starter FYF 4.0 edition (required)
npm run dev
```

Sign in at <http://localhost:3000/admin/login> with `admin@fyf.local` / `fyf-local-admin` by default, or with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` values present when `npm run env:local` or `npm run setup` ran.

Local development is intentionally isolated: `.env.local` points at the local Supabase stack (`http://127.0.0.1:54321`) and is gitignored. Do not replace it with production credentials for local dev unless you intend local work to modify production data.

### Cloud / production Supabase

For a fresh Supabase project:

1. Create the project at <https://supabase.com/dashboard>.
2. In the SQL Editor, run `supabase/schema.sql` once to create the tables, RLS policies, triggers, and the `site-assets` storage bucket. Do not also replay the local migration history on the same fresh project.
3. Configure Auth URL settings for your deployed site and local development origins.
4. Create the admin user and seed the first edition from your terminal using the production Supabase URL and service-role key (see below).
5. Configure the same variables in Vercel and deploy.

### Running production setup commands from the terminal

The one-time `setup` and `seed:edition` scripts read environment variables. Locally they read `.env.local`. To target a production Supabase project **without modifying `.env.local`**, pass the variables inline before the command. Inline variables exist only for that single process:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co \
  SUPABASE_SERVICE_ROLE_KEY=<service-role-key> \
  ADMIN_EMAIL=admin@example.com \
  ADMIN_PASSWORD=<strong-password> \
  npm run setup
```

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co \
  SUPABASE_SERVICE_ROLE_KEY=<service-role-key> \
  npm run seed:edition
```

If copying as a single line is easier in your shell, the same commands work without line continuations:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<service-role-key> ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=<strong-password> npm run setup
```

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<service-role-key> npm run seed:edition
```

Useful seeder flags:

```bash
npm run seed:edition -- --force                      # overwrite published/draft on existing slug
npm run seed:edition -- --slug=fyf-5-1 --name="FYF 5.1" --inactive
npm run seed:edition -- --from=./content.json        # seed from validated JSON
```

The seeder validates content against `siteContentSchema` before writing. It exits without overwriting an existing slug unless `--force` is supplied.

> Use a rotated service-role/secret key if one has ever been exposed, and keep it server-only. It must never be prefixed with `NEXT_PUBLIC_`.

### Environment variables

| Variable                         | Purpose                                                                             |
| -------------------------------- | ----------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`       | Supabase project URL                                                                |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`  | Supabase publishable/anon key (browser-safe auth)                                   |
| `SUPABASE_SERVICE_ROLE_KEY`      | Server-only writes; required by `setup`, `seed:edition`, APIs                       |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Credentials seeded by `npm run setup` (not needed by the app)                       |
| `NEXT_PUBLIC_SITE_URL`           | Canonical URL for metadata, sitemap, and robots (fallback: `http://localhost:3000`) |

For Vercel production, set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable key), `SUPABASE_SERVICE_ROLE_KEY` (rotated secret), and `NEXT_PUBLIC_SITE_URL` on the project. Vercel does not read `.env.local`.

### Placeholder images

All initial artwork is generated locally at the reference site's dimensions, so development does not depend on manually downloading images:

```bash
npm run placeholders
```

This runs `scripts/generate-placeholders.py` and writes placeholder assets to `public/assets/`. Replace them from the admin when final artwork is available.

---

## Scripts

| Script                 | What it does                                                          |
| ---------------------- | --------------------------------------------------------------------- |
| `npm run dev`          | Start the Next.js development server                                  |
| `npm run build`        | Production build                                                      |
| `npm run start`        | Serve the production build locally                                    |
| `npm run typecheck`    | Run `tsc --noEmit`                                                    |
| `npm run format`       | Format the repository with Prettier defaults                          |
| `npm run format:check` | Check formatting without writing                                      |
| `npm run db:start`     | Start local Supabase stack                                            |
| `npm run db:stop`      | Stop local Supabase stack                                             |
| `npm run db:reset`     | Reset local database and apply migrations                             |
| `npm run db:types`     | Regenerate `src/shared/lib/database.types.ts` from local Supabase     |
| `npm run env:local`    | Write `.env.local` from local Supabase status                         |
| `npm run dev:local`    | Run `env:local` then start the dev server                             |
| `npm run setup`        | Create/link the admin user and ensure the `site-assets` bucket exists |
| `npm run seed:edition` | Seed one edition from `scripts/starterContent.mjs` or validated JSON  |
| `npm run placeholders` | Generate placeholder artwork at reference dimensions                  |

---

## Code Quality and Editor Setup

- **Prettier 3 defaults** (no custom `.prettierrc`). `.prettierignore` excludes build output, lockfiles, `.env.local`, generated database types, and `supabase/config.jsonc` (whose JSONC syntax is incompatible with Prettier's default trailing commas).
- **Zed format-on-save:** `.zed/settings.json` enables format-on-save with Prettier's built-in integration, using the project's local Prettier install.
- Run `npm run format:check` and `npm run typecheck` before pushing. Production build verification: `npm run build`.

---

## Project Structure

```text
src/
  app/
    page.tsx                  public landing page (server-rendered SEO)
    preview/                  draft renderer used by the admin iframe
    admin/                    login and protected admin routes
    api/                      route handlers (content, upload, registrations, auth)
    layout.tsx                fonts, metadata, providers, hidden credit block
    globals.css               Tailwind v4 theme tokens and base layer
  features/
    landing/                  public page sections, hooks, motion variants
    preview/                  shared preview renderer and edit bridge
    admin/                    admin shell, visual editor, fields editor, hooks
  shared/
    content/                  siteContentSchema (Zod) and content types
    lib/                      Supabase clients/store, API helpers, query client,
                              DB types, upload limits, mergeDeep, path utils
    types/                    shared API response contract
scripts/
  setup.mjs                   one-time admin user + storage bucket setup
  seed-edition.mjs            validated edition seeder
  starterContent.mjs          clean starter SiteContent
  local-env.mjs               writes .env.local from local Supabase status
  generate-placeholders.py    generates placeholder artwork with Pillow
supabase/
  schema.sql                  production schema, RLS, triggers, storage bucket
  migrations/                 local migration history
  config.jsonc                local Supabase configuration
public/assets/                generated placeholder artwork
```

---

## Credits

- **Adekuoroye** — commissioned the project, provided the design reference and brief, and helped shape the content-editing scope.
- **Mr Ola ([@Lambdola](https://github.com/Lambdola))** — inspiration for the inline on-page editing experience and Supabase-backed content direction.
