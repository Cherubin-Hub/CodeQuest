---
name: codequest-lessons
description: Write, fix or review CodeQuest lessons, quizzes, cheat sheets, chapters and whole journeys in content/. Use when adding or changing lesson .md files or course.json, planning a new journey or chapter, briefing parallel lesson writers, or when content:verify fails.
---

# CodeQuest lessons

CodeQuest teaches coding through short lessons that the learner solves in the browser. Each lesson is one Markdown file, graded by a simulated runtime. The **same runner** grades lessons in the app and in `npm run content:verify`, so a lesson that verifies works for learners.

Read these before writing:

- [references/lesson-format.md](references/lesson-format.md): the exact file format, kinds, quizzes, cheat sheets, `course.json` and levels.
- [references/tests-and-runners.md](references/tests-and-runners.md): test types, which runner grades each journey, and how to learn what a runner supports.
- [references/writer-brief.md](references/writer-brief.md): a template for briefing parallel writers (subagents) on a large batch.

## Rules that are never bent

1. **Original content only.** Write every explanation, example, exercise and quiz in your own words. Never copy or paraphrase text, examples or exercises from official docs (MDN, python.org, react.dev, nodejs.org and so on), W3Schools, freeCodeCamp, Codecademy, Coddy, The Odin Project, books or other courses. Covering the same topic is fine; the wording and examples must be ours.
2. **Teach only what came before.** A lesson uses only concepts from earlier lessons in the journey, or the one it introduces. Check the chapter order in `course.json`.
3. **The task states every exact value the tests check:** names of files, functions and variables, exact strings to print, routes, status codes and JSON shapes. A learner must never fail a test for a detail the task didn't mention.
4. **The solution passes every test, and the starter fails at least one.** `content:verify` enforces both.
5. **Facts must be right for the version we teach.** When unsure, check the runtime's or library's own docs. For Next.js, read `node_modules/next/dist/docs/`. If the simulator behaves differently from the real thing, teach the real behaviour and write tests that hold in both. Report the difference so the simulator can be fixed.
6. **Only touch content files.** Change `lib/runner/*` only when the user asked for runner work, or when you found a simulator bug and the fix is small and you re-run that runner's tests.

## Workflow

1. **Plan.** Read the journey's `course.json`, two or three existing lessons in it (one plain lesson, one `mastery`, and its `project` lesson if there is one), and one cheat sheet. For a new chapter, list the lesson slugs and one-line goals first, in teaching order.
2. **Learn the runner.** Read the comment at the top of the journey's harness in `lib/runner/` (see the table in tests-and-runners.md). It lists what the sandbox supports and which `$helpers` `expr` tests can use. Don't promise learners features the sandbox lacks.
3. **Write** each lesson file in `content/<journey>/lessons/<slug>.md`, and one cheat sheet per chapter in `content/<journey>/cheatsheets/<chapter-slug>.md`. Use the Write tool: Bash heredocs break on backticks.
4. **Register** new slugs in the chapter's `lessons` array in `course.json`, in order.
5. **Verify** from the project folder (Git Bash):
   `npm run content:verify -- --path <journey> <slug> <slug> …`
   The main JavaScript journey uses `--path javascript`. Fix until it prints `✓ N lesson(s) verified`. With no slugs it checks the whole journey and its level rules. Slugs not yet listed in `course.json` can be verified too.
   The scripts are `.ts` files run directly by Node, which needs **Node 22.18+ (24 recommended)**. Run `node -v` first. If the active one is older and a newer one is installed (with nvm, for example), prefix only your own command: `export PATH="<folder of Node 24>:$PATH" && npm run content:verify …`. Don't run `nvm use`: it changes Node for the user's other projects.
6. **Re-read** every file as a learner: is the task unambiguous, the hint helpful without giving the answer away, the theory short and correct, and the quiz fair?
7. **Ship (only when the user asks):**
   - `npm run seed:generate` rebuilds `supabase/seed.sql`.
   - `npm run db:apply` writes migrations and the seed to the **shared production Supabase database**. Get the user's explicit OK first. If it fails with a certificate error, antivirus software may be intercepting HTTPS: point `NODE_EXTRA_CA_CERTS` at that software's root certificate. Never turn off TLS verification.
   - To browser-test a lesson, run it on the dev server, but never press **Submit**: that gives the user's account XP.
   - Commit or deploy only when the user asks. The GitHub repo is public.

## Style

- Friendly and encouraging, plain words, short sentences. Address the learner as "you".
- Theory: one idea, about 90–200 words, with 1–3 small code blocks and the output when it helps. Recaps: 40–90 words.
- Vary the themes: bakeries, plant shops, libraries, bike rentals, space stations, weather stations, music festivals, pet shelters, recipe boxes, hiking trails, board games, coffee roasters, museums, sports clubs. Avoid foo/bar and the classic doc examples.
- Code: clean and modern, in the journey's usual style. JavaScript and TypeScript use 2-space indent, double quotes and semicolons.
- 3–5 tests per lesson. Check behaviour (output, return values, responses, files) first. Use `code` and `nocode` tests to require the concept being taught.

## Large batches

To write a whole journey or several chapters, split the chapters among writer subagents working in parallel. Give each the brief from [references/writer-brief.md](references/writer-brief.md), filled in, and a disjoint set of files. Write the journey's first lesson (`<prefix>-hello`) yourself first, as the model. When writers report differences between the simulator and the real runtime, decide whether to fix the runner. Afterwards, re-verify the whole journey yourself.
