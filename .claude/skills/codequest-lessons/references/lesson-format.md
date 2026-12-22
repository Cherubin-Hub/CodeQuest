# Lesson file format

Parsed by `scripts/content.ts` (`parseLesson`, `parseQuiz`, `loadContent`, `checkLevels`). When this file and the code disagree, the code wins: read it and update this file.

## Lesson file: `content/<journey>/lessons/<slug>.md`

The main JavaScript journey lives directly in `content/` (`content/lessons`, `content/cheatsheets`, `content/course.json`).

```
---
title: Accessing Elements        (required; never wrap it in quotes)
kind: theory_practice            (theory_practice | mastery | project; default theory_practice)
xp: 30                           (optional; defaults: theory_practice 10, mastery 25, project 100)
gems: 5                          (optional; defaults: theory_practice 2, mastery 5, project 25)
---
=== theory
Markdown shown beside the editor.
=== task
Exact instructions. State every value the tests check.
=== hint
One or two lines (optional section).
=== setup
Optional. Read-only fixture files, or for SQL the script that builds the database.
=== starter
Code the learner starts with. Must fail at least one test.
=== solution
Reference answer. Must pass every test.
=== tests
type | Name shown to the learner | value
=== quiz
Optional multiple-choice questions shown before the editor.
```

- Section headers are exactly `=== name` on their own line. The required sections are theory, task, starter, solution and tests. Each test line has exactly two ` | ` separators before the value; the value may contain further pipes.
- Slugs are kebab-case and unique within the journey. Most journeys use a short prefix (`nd-` Node, `nx-` Next.js and so on). Look at the journey's existing slugs.

## Multi-file lessons

Journeys with projects (Node, Next.js, React and others) put several files in starter, solution and setup. Each file starts with a marker line:

```
==> index.js <==
import { total } from "./cart.js";
console.log(total([2, 3]));

==> cart.js <==
export function total(items) { return items.reduce((a, b) => a + b, 0); }
```

With one file, skip the marker: the code becomes the journey's default file (Node `index.js`, Next.js `app/page.jsx`; see `lib/runner/files.ts`). `=== setup` files appear as locked, read-only tabs. Some runners give special setup files a meaning: in Node, `.argv` sets command-line args and `.env` is read by `process.loadEnvFile()`. Check the runner's harness comment.

## Kinds and naming

| Kind | Slug and title | Notes |
|---|---|---|
| `theory_practice` | `<prefix>-<topic>`, a plain title | One idea, a short task. Most lessons. |
| `mastery` | `mastery-<chapter>`, title `Mastery Challenge` or named after the topic (check the journey) | A harder task using the whole chapter, short intro. |
| `mastery` (recap) | `recap-<chapter>`, title `Recap: <Chapter title>` | Theory 40–90 words; combines the chapter. |
| `theory_practice` (project step) | `<prefix>-<project>-N`, title `Step N: <Name>`, usually `xp: 15` | Step 1 sets the scene. Each later starter = the previous solution plus a `// Step N:` comment where the new work goes. Same setup in every step. |
| `project` | `project-<prefix>-<name>`, title `Final Project: <Name>` | **Exactly one per level, and it is the last lesson of that level.** Big task with a numbered requirement list; tests act as the checklist. |

Some journeys also use `final-<name>` mastery lessons (title `Final: <Name>`, `xp: 40`, `gems: 10`) before the level's project.

## Quiz section

```
=== quiz
? What does this print?
```js
console.log([1, 2][1]);
```
- `1`
+ `2`
- `undefined`
> Index 1 is the second item.
```

- `? ` starts a question. It can continue on following lines, including code fences.
- `- ` marks a wrong choice and `+ ` the one right choice: 2–5 choices, exactly one `+`.
- `> ` lines are the explanation shown after answering (optional, but always add one).
- At most 5 questions. The JavaScript journey gives every theory + practice lesson a quiz. Elsewhere it's optional, but match what the journey already does.
- Questions test the theory just taught. Make the wrong choices plausible mistakes, not jokes.

## Cheat sheets: `cheatsheets/<chapter-slug>.md`

One per chapter. Short `##` headings, code blocks and small tables. No `//` notes inside tables. Model: `content/react/cheatsheets/react-introduction.md`.

## `course.json`

```json
{
  "path": { "slug": "nodejs", "title": "Node.js", "description": "…" },
  "language": "node",
  "courses": [
    { "step": 1, "slug": "nodejs-fundamentals", "title": "…", "description": "…", "level": "beginner",
      "chapters": [ { "slug": "nd-introduction", "title": "Introduction", "lessons": ["nd-hello", "nd-console"] } ] },
    { "step": 2, "slug": "nodejs-advanced", "title": "…", "description": "…", "level": "intermediate", "chapters": [] }
  ]
}
```

- `language` (top level or per course) chooses the runner. Values are the `Language` type in `scripts/content.ts`.
- Every course needs a `level`: `beginner`, `intermediate`, `advanced` or `expert` (see `lib/levels.ts`). A journey has all four levels, in step order. A level with no lessons yet shows as "Coming soon".
- `checkLevels` requires each written level to contain exactly one `project` lesson, as its last lesson. Usually that is its own chapter, for example `nd-final-project`.
- The main JavaScript journey's `course.json` also holds `missions`.

## Adding a whole new journey

Beyond the content folder, a new journey needs:

- its folder in `JOURNEY_DIRS` in `scripts/content.ts`
- the language in the `Language` types in `scripts/content.ts` and `lib/types.ts`
- a runner, plus its dispatch in `scripts/verify-content.ts` and in the lesson player
- a catalog entry and icon in `lib/catalog.ts`
- a Supabase migration that adds the language to `courses_language_check`

Look at how the most recent journey was added (`git log --stat`) and follow the same steps.
