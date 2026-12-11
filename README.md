# CodeQuest

A gamified coding-learning app: bite-sized JavaScript lessons that run in the browser, with XP, levels, gems, daily streaks, a weekly league, daily missions and XP boosts.

**Stack:** Next.js 16 (App Router) · Tailwind CSS v4 · Supabase (Postgres + Auth) · CodeMirror 6 · deployed on Vercel.

## Project layout

| Path | What it is |
| --- | --- |
| `app/(app)/` | Signed-in pages: Journey (`/`), `/leaderboard`, `/missions`, `/profile`, and "coming soon" pages |
| `app/lesson/[slug]/` | Full-screen lesson player (theory, editor, console, tests) |
| `app/(auth)/` | Login / sign-up; `app/auth/confirm` handles email confirmation links |
| `app/actions.ts` | Server actions (auth, complete lesson, claim mission, update profile) |
| `lib/data.ts` | Server-side data loaders (journey, missions, leaderboard) |
| `lib/runner/` | Sandboxed code runner: learner code runs in a throwaway Web Worker with a 3s timeout and no network |
| `lib/game.ts` | Levels, league tiers, streak helpers (level curve mirrors `level_for_xp` in SQL) |
| `content/` | **Course content**: `course.json` + one Markdown file per lesson + chapter cheat sheets |
| `scripts/` | `verify-content.ts` (every solution passes, every starter fails) and `generate-seed.ts` |
| `supabase/migrations/` | Schema, RLS policies and game RPCs |
| `supabase/seed.sql` | Generated from `content/`; safe to re-run |

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Apply the schema, then the content (either way works):
   - **SQL editor:** paste and run `supabase/migrations/20261204000000_init.sql`, then `supabase/seed.sql`.
   - **CLI:** `npx supabase login`, `npx supabase link --project-ref <ref>`, `npx supabase db push`, then run `seed.sql` in the SQL editor.
3. **Authentication → URL Configuration:** set the Site URL to your production URL and add `http://localhost:3000/**` and `https://<your-app>.vercel.app/**` as redirect URLs.
4. For quick local testing you can turn off **Confirm email** under Authentication → Sign In / Providers → Email. If you keep it on, sign-up shows "check your inbox" and the link lands on `/auth/confirm`.

## 2. Run locally

```bash
cp .env.example .env.local   # then fill in URL + publishable (or anon) key
npm install
npm run dev
```

Open http://localhost:3000, sign up, and start the first lesson.

To load the schema and lessons from your machine, put the Session pooler connection string in `.env.local` as `SUPABASE_DB_URL` and run `npm run db:apply`. It's safe to re-run, and passwords with `#` or `@` work as-is.

**"fetch failed" / `UNABLE_TO_VERIFY_LEAF_SIGNATURE` locally?** Antivirus HTTPS scanning (Avast, AVG, Kaspersky…) or a corporate proxy is replacing Supabase's certificate. Either add an exception for `*.supabase.co` in the antivirus, or point Node at its root certificate before `npm run dev`. For Avast:

```powershell
$env:NODE_EXTRA_CA_CERTS = "C:\ProgramData\Avast Software\Avast\wscert.pem"
```

Never "fix" it by disabling TLS verification. Vercel is not affected.

## 3. Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, **Add New → Project**, import the repo (framework: Next.js, defaults are fine).
3. Add environment variables `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`), and optionally `NEXT_PUBLIC_SITE_URL`.
4. Deploy, then add the Vercel URL to Supabase's redirect URLs (step 1.3).

## Writing lessons

Each lesson is `content/lessons/<slug>.md`:

```
---
title: Modulo Operator
kind: theory_practice      # or mastery, or project (a level's final project)
xp: 10                     # optional (defaults: 10 / mastery 25 / project 100)
---
=== theory
Markdown explanation…
=== task
What the learner must do…
=== hint
Optional hint…
=== starter
// starter code
=== solution
// reference solution (not shipped to the database)
=== tests
output | Prints 2h 15m | 2h 15m
includes | Mentions hours | 2h
expr | minutes is 15 | minutes === 15
code | Uses the % operator | /%\s*60/
nocode | Doesn't hard-code the answer | /console\.log\("2h 15m"\)/
```

Test types: `output` (whole console output, `\n` for new lines), `includes`, `expr` (a JS expression evaluated after the learner's code), `code` / `nocode` (regex against the source).

Add the slug to a chapter in `content/course.json`, then:

```bash
npm run content:verify   # solution must pass, starter must fail
npm run seed:generate    # rewrites supabase/seed.sql
```

and run the new `seed.sql` against the database.

## Skill levels and final projects

Every journey has four levels: **Beginner → Intermediate → Advanced → Expert** (see `lib/levels.ts`). Each course in `course.json` has a `"level"`, and a level can span several courses. A level whose courses have no chapters yet shows as "Coming soon".

Every level that has lessons must **end with exactly one final project**: a lesson with `kind: project`, in its own "Final Project: …" chapter at the end of the level's last course. A final project is the level's test. The learner gets a brief (`=== theory`) and a numbered list of requirements (`=== task`), and builds the whole thing from a near-empty starter. Each test is one requirement and is shown as a checklist, so give tests readable names and check behaviour with inputs other than the sample data. `npm run content:verify` enforces these rules.

Lessons unlock in order across the whole journey, so the next level opens only after the previous level's final project is passed.

## JavaScript curriculum

The JavaScript journey now contains 210 lessons across four levels. See [the curriculum and readiness criteria](content/javascript-curriculum.md) for the coverage map, prerequisite audit, runtime limits, and independent delivery rubric.

| Level | Lessons | Final project |
| --- | ---: | --- |
| Beginner | 92 | Expense Tracker |
| Intermediate | 45 | Accessible Task Board |
| Advanced | 44 | Bounded Task Pool |
| Expert | 29 | Dependency Workflow Engine + independent application delivery |

The original 82 Beginner lesson IDs are retained, with prerequisite ordering corrected and 10 new foundational exercises. Later levels add objects, modules, actual DOM/event/form labs, storage, HTTP fixtures, async control flow, testing, language mechanics, algorithms, security boundaries, resource ownership, tooling and delivery practice. The Inventory Manager is now an Intermediate mastery project before the browser final project.

Console lessons run in a disposable worker. Browser lessons run in an isolated iframe; Storage and fetch use deterministic fixtures. Multi-file module labs support static relative imports and exports. The curriculum document explains the boundaries rather than treating the sandbox as a full production runtime. Existing course/lesson identities are retained for progress continuity.

```bash
npm run content:verify:javascript # verify all JavaScript solutions and starters
npm run test:js-runner            # synchronous and asynchronous grading
npm run test:js-labs              # DOM, modules, fixture HTTP, preview protocol
npm run seed:generate             # generate database content, excluding solutions
```

Apply the updated generated supabase/seed.sql to Supabase (or run npm run db:apply with the configured database connection) for the content to appear in the app. Generating the seed does not update a live database.

## React curriculum

React contains **164 lessons**: 84 Beginner, 30 Intermediate, 28 Advanced and 22 Expert. The original 76 lessons retain their identities, with corrected identity/effect guidance and eight new foundational exercises. Previously empty later levels now teach reducers, context, custom hooks, reliable requests, accessible interactions, routing contracts, error boundaries, Suspense, Actions, optimistic updates, external stores, caching and measured performance.

Each level ends with a project: Workout Tracker, Reading Planner, Project Explorer and Team Workspace. See [React curriculum and required delivery review](content/react-curriculum.md) for prerequisites, coverage, sandbox limitations and the independent real-application assessment. Live backend integration, framework routing, server rendering/hydration and deployment must be practiced outside the client sandbox.

Run `npm run content:verify:react` and `npm run test:react-runner` to validate content and grading. Run `npm run seed:generate` followed by the configured `npm run db:apply` to publish database content. The shared lesson-loading feedback and complete level totals also apply to React.

## News and release announcements

Signed-in learners can open `/news` from the desktop sidebar or mobile navigation. The latest release also appears as a dismissible “What's new” dialog once per account and release, on their first signed-in visit after that release. Opening the News page directly counts as viewing it and does not interrupt the reader with the dialog. Full-screen lessons are not interrupted.

Release content lives in `lib/news.ts`, newest first. Add a new, unique release ID when publishing a new announcement; retain old entries for the News archive. Announcements cover the JavaScript and React curriculum updates and loading feedback changes.

Apply `supabase/migrations/20261221000000_news_receipts.sql` through the project's database migration workflow (`npm run db:apply`). Account-level receipts and an atomic `claim_news` function prevent the same release being shown again across logins, tabs, or devices. Receipt writes happen only after the signed-in client mounts, not during rendering or prefetching. If the database is temporarily unavailable, learning continues and a later visit can retry. The News page remains readable.

Run `npm run test:news` for session deduplication, account/release separation, retry behavior, and dialog lifecycle checks. Dialog tests use jsdom with the native dialog API modeled; they do not replace real-browser keyboard/accessibility testing.

## Game rules

- **XP & levels:** level *L* starts at `50·L·(L−1)` XP (100, 300, 600, 1000…).
- **Lessons** unlock in order; the first completion awards XP + gems, and replays award nothing.
- **Streak** grows by one for each consecutive day (in the learner's time zone) with at least one completed lesson.
- **Daily missions** reset at local midnight. Claiming all of them grants an **XP boost ⚡** that doubles the XP of the next lesson.
- **League:** weekly XP ranking (resets Monday 00:00 UTC). League name is based on level.

All rewards are granted by `SECURITY DEFINER` Postgres functions. Row-level security lets users read only their own progress, and stat columns (XP, gems, streak) can't be updated directly.

**Known limitation:** tests run in the learner's browser, so a determined user could call `complete_lesson` without solving the lesson. That's acceptable for a learning app; server-side verification could be added later with a sandboxed runner.
