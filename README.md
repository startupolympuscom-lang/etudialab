# EtudiaLab

Étudier → Pratiquer → Maîtriser. A production-grade learning platform: public
marketing site, freebie lead-conversion funnel, Supabase authentication,
resumable student onboarding, a deterministic curriculum-matching engine, a
full learning experience (dashboard, learning path, subject/module pages), an
assessment engine with server-side grading, a corrective-learning
(remediation) loop, and a role-protected admin system — all backed by
Postgres Row Level Security.

## 1. What was implemented

- **Public site**: homepage, how-it-works, subjects/levels, pricing, FAQ,
  freebies list, and `/freebies/[slug]` lead-capture pages with UTM tracking
  and automatic lead-to-account linking on signup.
- **Auth**: email/password signup with email confirmation, login, magic link
  (`signInWithOtp`), forgot/reset password, logout, session refresh via
  `proxy.ts` (Next 16's middleware convention), server-side route protection.
- **Roles**: `student`, `parent`, `content_editor`, `admin`, `super_admin`,
  stored in `public.user_roles` and resolved server-side on every request —
  never trusted from the client. RLS + `requireRole()` server guards enforce
  this in depth (RLS is the real boundary; the guard is UX).
- **Onboarding**: 7-step resumable wizard (location, level/branch, subjects
  + confidence, goals, availability, preferences, review) persisted to
  `onboarding_responses` after every step; on completion, deterministically
  matches curricula and builds a `learning_path` with the first module
  recommended and the rest locked.
- **Learning experience**: dashboard (continue learning, progress, upcoming
  assessments, areas needing practice, mastery by skill, recently completed
  modules), `/path` (full learning path), `/learn/[subjectCode]` (subject
  outline), `/learn/[subjectCode]/[moduleSlug]` (module page — lessons,
  resources, objectives, content-completion tracking separate from mastery).
- **Assessment engine**: question navigation, review-before-submit, grading
  only after final submission, single/multiple choice, true/false, numeric
  (tolerance), and manually-reviewable short-text questions. Mastery is
  computed per skill (`skill_mastery`), the learning path unlocks the next
  module on mastery, and correct answers/explanations are never sent to the
  client while an attempt is in progress.
- **Remediation loop**: wrong-answer review (submitted vs. correct answer,
  method, why it was wrong, lesson reference), auto-generated targeted
  practice recommendations, a practice flow, and reassessment — matching the
  Study → Mastery decision → (loop back via remediation) → Verified mastery →
  Next module flow from the brief.
- **Admin (`/admin`)**: every route is protected server-side via
  `requireRole()` on top of RLS. Leads/conversions, freebie CRUD with
  publish workflow, grades CRUD (admins can add/modify levels with no
  deploy), subjects, curricula with publish status, module/lesson editing,
  assessment publish toggle, student progress overview, role management
  (only `super_admin` can grant/revoke `admin`/`super_admin`), and an audit
  log recording sensitive actions.
- **Bootstrap script**: `npm run bootstrap:admin` safely creates the first
  `super_admin` using the service-role key, never overwrites an existing one,
  and prints a temporary password to the terminal only (see §11).

## 2. Architecture

- **Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict), Tailwind v4.**
- **Supabase**: Auth, Postgres + RLS, Storage (`media`, `avatars` buckets).
- Route groups: `(marketing)` public site, `(auth)` auth pages, `(app)`
  protected student app (dashboard/path/learn/progress/settings),
  `(assessment)` minimal-distraction layout for assessment/practice, `admin`
  the admin console.
- `src/utils/supabase/{client,server,middleware,admin}.ts` — browser client,
  server (RLS-enforced) client, session-refresh middleware, and a
  service-role admin client (`server-only`, used only by the bootstrap
  script and narrowly-scoped admin actions — never imported client-side).
- `src/lib/*.ts` — server-only data-access modules (one per domain: `auth`,
  `content`, `onboarding`, `learning`, `modules`, `assessments`,
  `assessment-results`, `practice`, `admin/*`) called from Server
  Components and Server Actions. Zod validation on every mutation, both
  client-side (UX) and server-side (the actual boundary).
- **Design system**: `src/components/ui/*` (Button, Card, Badge, ProgressBar,
  EmptyState, Alert, form fields) built on the brand palette (Electric
  Violet / Punch Coral / Volt Cyan / Midnight Navy / Sunlit Yellow / Cloud
  White), Manrope headings + IBM Plex Sans body, the "Ascending E" rails used
  as dividers/progress indicators/loading states, and EDI the mascot used
  sparingly (onboarding, empty states, results, celebrations).
- `prefers-reduced-motion` respected; keyboard-navigable forms with visible
  focus states; skeleton/empty/error/locked/success states throughout.

### A note on a TypeScript sharp edge (read if you touch `lib/*.ts`)

With this project's ~30-table `Database` type, the installed
`@supabase/postgrest-js` version's generic inference for query results
silently collapses to `never` under full-project compilation unless every
`const { data } = await supabase.from(...)…` has an **explicit inline type
annotation**, the wrapping function has an explicit return type, and
`.insert()/.update()/.upsert()` payloads are wrapped with `asWritePayload()`.
This was empirically root-caused (not guessed) — see `AGENTS.md` for the
full pattern and rationale before adding new Supabase queries.

## 3. Database schema & migrations

All schema lives in `supabase/migrations/*.sql`, applied in order:

| File | Contents |
|---|---|
| `0001_extensions_and_helpers.sql` | extensions, `content_status` enum, `set_updated_at()` trigger |
| `0002_roles_profiles.sql` | `app_role` enum, `profiles`, `user_roles`, `parent_student_links`, role helper functions, new-user trigger, RLS |
| `0003_leads_freebies.sql` | `freebies`, `leads`, `freebie_conversions`, RLS |
| `0004_curriculum.sql` | `academic_systems`, `grades`, `branches`, `subjects`, `curricula`, `units`, `modules`, `module_prerequisites`, `lessons`, `learning_resources`, `learning_objectives`, `module_objectives`, RLS |
| `0005_onboarding.sql` | `onboarding_responses`, RLS |
| `0006_learning_paths_progress.sql` | `learning_paths`, `learning_path_items`, `module_progress`, `resource_progress`, RLS |
| `0007_assessments.sql` | `assessments`, `assessment_questions`, `question_choices`, `assessment_attempts`, `attempt_answers`, RLS |
| `0008_mastery_remediation.sql` | `skill_mastery`, `practice_sets`, `practice_set_questions`, `remediation_recommendations`, `practice_attempts`, `practice_attempt_answers`, RLS |
| `0009_admin_audit.sql` | `admin_audit_logs`, RLS |
| `0010_storage.sql` | `media`/`avatars` Storage buckets + policies |

Every table has `created_at`/`updated_at` (or `created_at` where updates
don't apply), foreign keys with sensible `on delete` behavior, and indexes on
the columns actually queried (foreign keys, status, `(user_id, ...)` lookups).

Seed data: `supabase/seed/seed.sql` — Moroccan academic levels (3ème Collège,
Tronc Commun, 1ère Bac, 2ème Bac + branches), one subject (Mathématiques),
one full curriculum → unit → module → lesson, one mastery assessment
covering all five question types with explanations/method/lesson references,
one targeted-practice cycle, and one published freebie. Idempotent (safe to
re-run).

## 4. Row Level Security overview

RLS is enabled on every table; policies are defined inline in each migration
file. The short version:

- **Students** read/write only their own `profiles`, `onboarding_responses`,
  `module_progress`, `resource_progress`, `learning_paths`/`items`,
  `assessment_attempts`/`attempt_answers`, `skill_mastery`,
  `remediation_recommendations`, `practice_attempts`/`answers`.
- **Students** read only **published** curriculum content (curricula → units
  → modules → lessons → resources, cascade-checked via `status = 'published'`
  joins), and published freebies/assessments/practice_sets.
- **Correct answers stay in the database column, not the client's data set**
  during an active attempt: RLS allows reading `assessment_questions`/
  `question_choices` for a published assessment (needed to render the
  question), but the app code only ever *selects* `is_correct`/`explanation`/
  `method_steps`/`numeric_answer`/`short_text_answer` from server-only
  functions gated on attempt status = submitted/graded (`lib/assessment-results.ts`).
  This is a column-level discipline enforced in application code, documented
  at the policy definition in `0007_assessments.sql`.
- **Parents** read (never write) a linked student's data, via
  `parent_student_links` (status `active`) checked through a
  `SECURITY DEFINER` helper (`is_parent_of`), which admins manage.
- **`content_editor`** can manage all curriculum/content tables (subjects
  through lessons, assessments, questions, practice sets) but has **no**
  access to `user_roles`, `leads`, or other operational tables.
- **`admin`/`super_admin`** can read/manage operational data (leads, student
  progress, attempts, audit logs) in addition to content.
- **Only `super_admin`** can insert/update/delete `user_roles` — enforced by
  RLS policy `"user_roles: super_admin manage"`, independent of the
  application-layer check in `src/app/admin/users/actions.ts`.
- **Public/anonymous** visitors can `select` published freebies/marketing
  content and `insert` into `leads`/`freebie_conversions` (the lead-capture
  form) — nothing else.
- **Service-role** operations (the bootstrap script, `src/utils/supabase/admin.ts`)
  bypass RLS entirely and are strictly server-only (`import "server-only"`
  makes an accidental client-bundle import a build error). The service-role
  key is never sent to the browser.
- Helper functions `has_role`, `is_admin`, `is_super_admin`,
  `is_content_editor_or_above`, `is_parent_of` are `SECURITY DEFINER` +
  `STABLE`, so RLS on `user_roles` itself can't recurse.

## 5. Setup instructions

```bash
npm install
cp .env.example .env.local   # fill in the values below
```

## 6. Required environment variables

| Variable | Where it's used | Required |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | client + server | yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | client + server (RLS-enforced) | yes |
| `SUPABASE_SERVICE_ROLE_KEY` | server-only: bootstrap script, lead-linking on signup | for admin bootstrap |
| `BOOTSTRAP_ADMIN_EMAIL` / `BOOTSTRAP_ADMIN_PASSWORD` | bootstrap script | optional (auto-generates a password if omitted) |
| `NEXT_PUBLIC_SITE_URL` | auth email redirect links | yes (defaults to `http://localhost:3000`) |

`.env.local` in this session is already filled in with the URL and anon
("publishable") key you provided in chat. **The service-role key was not
provided and could not be filled in.**

## 7. Supabase configuration instructions

1. In the Supabase Dashboard, open **SQL Editor** and run each file in
   `supabase/migrations/` **in order** (0001 → 0010), or use the Supabase CLI:
   ```bash
   supabase link --project-ref uewxohrfqtvjtudgzsgm
   supabase db push   # applies supabase/migrations/*.sql
   ```
2. **Auth settings** (Dashboard → Authentication → URL Configuration): set
   Site URL to your deployed URL (or `http://localhost:3000` for local dev)
   and add `http://localhost:3000/auth/callback` (and your production
   equivalent) to Redirect URLs — required for email confirmation, magic
   link, and password recovery to redirect back correctly.
3. **Email templates**: the default Supabase auth email templates work as-is;
   customize sender/branding later if desired.
4. Confirm the `media` and `avatars` Storage buckets exist (created by
   `0010_storage.sql`) and are public-read.

> **Important — this session could not apply the migrations.** This sandbox's
> outbound network policy blocks the Supabase host (`*.supabase.co`) at the
> proxy level (confirmed: `CONNECT` to the project host returns a 403 from
> the environment's egress gateway, independent of credentials), so no
> `psql`/Supabase CLI/REST call could reach your project from here. All SQL
> is written, reviewed, and ready — you (or a session with Supabase network
> access) need to run step 1 above once.

## 8. Seed instructions

After migrations are applied, run `supabase/seed/seed.sql` the same way
(SQL Editor, or `supabase db execute -f supabase/seed/seed.sql`). It's
idempotent — safe to re-run.

## 9. Local development

```bash
npm run dev
```

## 10. Production build / deployment

```bash
npm run build
npm run start
```
Deploy anywhere Next.js 16 runs (Vercel, Node hosting, etc.) with the same
environment variables set (never expose `SUPABASE_SERVICE_ROLE_KEY` to the
client — it's server-only by construction here).

## 11. Admin URL and credentials

- **Admin URL**: `/admin` (e.g. `http://localhost:3000/admin` locally).
- **Bootstrap the first `super_admin`**:
  ```bash
  # in .env.local:
  SUPABASE_SERVICE_ROLE_KEY=<from Supabase Dashboard > Project Settings > API>
  # optionally: BOOTSTRAP_ADMIN_EMAIL / BOOTSTRAP_ADMIN_PASSWORD

  npm run bootstrap:admin
  ```
  This creates the Auth user if needed, upserts the profile, and grants
  `super_admin` — **it refuses to run if a `super_admin` already exists**, so
  it's safe to leave in package.json permanently.

**This session could not run that script**, for the same reason it couldn't
apply migrations: no `SUPABASE_SERVICE_ROLE_KEY` was provided in chat, *and*
outbound network to `*.supabase.co` is blocked from this sandbox regardless.
No admin account was created, and no credentials are being reported here —
doing so without actually creating the account would be exactly the kind of
faked result the brief explicitly asked not to produce.

**The one remaining action, once you have Supabase network access**: apply
the migrations (§7) and seed (§8), add `SUPABASE_SERVICE_ROLE_KEY` to
`.env.local`, then run `npm run bootstrap:admin` locally — it will print the
admin URL, email, and a one-time temporary password directly to your
terminal (never to the UI, logs, or committed files). Change that password
immediately after first login via `/settings`.

If you'd rather not use the service-role key at all, create the admin
manually:
1. Supabase Dashboard → Authentication → Users → **Add user** (set email +
   password, mark email confirmed).
2. Supabase Dashboard → SQL Editor:
   ```sql
   insert into public.user_roles (user_id, role)
   values ('<the new user''s UUID from step 1>', 'super_admin');
   ```
3. Sign in at `/login`, then visit `/admin`.

## 12. Completed tests

`npm test` (Vitest) — 36 tests, all passing, covering:

- **Grading/mastery** (`src/lib/__tests__/grading.test.ts`): single/multiple
  choice and true/false correctness, numeric tolerance, score computation,
  mastery threshold comparison, per-skill mastery-level/status resolution.
  This is the same pure logic `lib/assessments.ts`/`lib/practice.ts` call
  (extracted to `lib/grading.ts`, not duplicated), so the tests exercise the
  real grading and remediation-eligibility decisions.
- **Authorization** (`src/lib/__tests__/roles.test.ts`): `hasAnyRole` never
  grants access from an absent/empty role list, and role checks are
  allow-list based (a `student` role never implicitly grants staff access).
- **Authentication** (`src/lib/validations/__tests__/auth.test.ts`): signup
  (password length, confirmation match, email format, required fields),
  login, and reset-password schema validation.
- **Onboarding** (`src/lib/validations/__tests__/onboarding.test.ts`): every
  one of the 7 wizard steps' validation rules (required fields, confidence
  range 1–5, at least one goal/day, supported languages) — this test suite
  is what caught a real bug (below).
- **Lead capture** (`src/lib/validations/__tests__/lead.test.ts`): requires
  name + (email or WhatsApp) + consent.

**A real bug found and fixed by these tests**: zod's built-in `.uuid()`
enforces RFC 4122 version/variant bits, which rejects this project's
convenience seed UUIDs (e.g. `00000000-0000-0000-0000-000000000001`) even
though Postgres's `uuid` column type accepts them fine. Since onboarding and
several admin forms populate `<select>` options directly from seeded rows,
this would have silently broken those forms in production. Fixed with a
lenient UUID-shape validator (`src/lib/validations/common.ts`).

`npm run lint` and `npm run typecheck` are both clean; `npm run build`
produces a full production build of all routes.

## 13. Known limitations / recommended next steps

- **Migrations/seed/bootstrap were not run against the live Supabase
  project** from this session (network-blocked; see §7 and §11) — do this
  first before testing the live app.
- **Curriculum authoring UI is intentionally partial**: grades have full
  CRUD (as required), subjects/curricula have create + publish-status
  toggle, modules/lessons have edit forms — but creating new units/modules/
  lessons/assessment questions from scratch still requires the Supabase SQL
  Editor (see `supabase/seed/seed.sql` as a worked example covering every
  question type). A drag-and-drop content editor was out of scope for the
  time available; the data model (`sort_order` everywhere) is ready for one.
- **Manually-reviewed short-text answers** are stored and flagged
  (`needs_manual_review`) but there's no dedicated admin UI yet to grade
  them and recompute the attempt score — they're excluded from automatic
  score/mastery calculation so they never block the mastery loop.
- **Storage-hosted freebie files**: the freebie form accepts an external URL;
  direct upload to the `media` bucket from the admin UI isn't wired up yet
  (the bucket/policies exist and are ready).
- **Google OAuth**: not implemented, but the architecture (`@supabase/ssr`,
  `supabase.auth.signInWithOAuth`) is a small, additive change — no schema
  or RLS changes needed since `handle_new_user()` already works from any
  Auth provider.
- **i18n**: the interface is French-first with `preferred_language`/`locale`
  captured throughout the schema (profiles, onboarding), but Arabic/English
  UI strings and RTL layout are not yet implemented — only the data model is
  ready for them.
- **End-to-end/integration tests** (real Supabase, Playwright) weren't
  added — only unit tests for pure logic, since this sandbox has no network
  path to a live Supabase project to run them against.
