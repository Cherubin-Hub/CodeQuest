# Writer brief template

Use this to brief parallel writer subagents on a large batch. Fill in every `<…>`, and write the filled brief to a file in the scratchpad so every writer reads the same text. Give each writer a disjoint list of chapters (and so of files), and give each the path of the brief.

Before briefing, write the journey's model lesson (`<prefix>-hello`) yourself and get it to pass `content:verify`. Then read the runner's harness comment, and summarise in the brief only what writers need.

---

# CodeQuest <Journey> lesson-writing brief (shared by all writers)

Project: <absolute path of this repo>, a gamified coding app. We are adding lessons to the **<Journey>** journey (<runtime and version, e.g. Node 24>). Learner code runs in a sandboxed simulation (`lib/runner/<harness>.ts`), both in the app and in the content checker, so grading is identical everywhere.

You write lesson files in `content/<dir>/lessons/<slug>.md`, and one cheat sheet per chapter you own in `content/<dir>/cheatsheets/<chapter-slug>.md`. **Do not edit any other file**: not course.json, scripts, lib, other journeys, or other writers' files. Other writers work in parallel. Create files with the Write tool; Bash heredocs break on backticks.

Read first:

- `.claude/skills/codequest-lessons/references/lesson-format.md` and `tests-and-runners.md`
- `content/<dir>/lessons/<prefix>-hello.md` (the model lesson)
- `content/<dir>/course.json` (the chapter list)
- the comment at the top of `lib/runner/<harness>.ts`
- for cheat-sheet style, `content/react/cheatsheets/react-introduction.md`

## Originality (important)

Write everything in your own words, with your own examples. Do NOT copy or paraphrase text, examples or exercises from <the official docs for this topic>, MDN, W3Schools, freeCodeCamp, Codecademy, Coddy, The Odin Project or any course or book. The choice of topic is fine; the wording and examples must be original. Use a friendly, encouraging tone. Learners already know <prerequisites>. Vary the themes (bakeries, plant shops, libraries, bike rentals, space stations, weather stations, music festivals, pet shelters, recipe boxes, hiking trails, board games, coffee roasters, museums, sports clubs).

## What the sandbox does

<Bullet list distilled from the harness comment: supported APIs and packages, default file, special setup files, timers and network rules, output formatting quirks, things NOT supported. Tell learners only what matters for each lesson.>

## Tests for this journey

<The test types this runner supports, its `$helpers` with 3–6 example `expr` lines, and any ordering or state rules.>

## Kinds and titles

<Copy the rows that apply from the "Kinds and naming" table in lesson-format.md, with this journey's slug prefix and its project and step conventions.>

## Course order (use only concepts taught earlier or in the same lesson)

1. <Chapter title>: <slug> (<what it teaches>), <slug> (…), mastery-<chapter>
2. …

Final project for the level: `project-<prefix>-<name>` (<the scenario and its numbered requirements>).

## When done

From the project folder (Git Bash), run `npm run content:verify -- --path <dir> <your slugs separated by spaces>`, and fix until it prints `✓ N lesson(s) verified`. Re-read every file: is the task unambiguous about every value the tests check, and are the theory and quiz correct? Report back:

- the files you wrote
- any difference between the sandbox and the real runtime that you found
- the final verify output
