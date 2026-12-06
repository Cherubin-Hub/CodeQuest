---
title: Dark Mode Variants
kind: theory_practice
xp: 10
---
=== theory
Tailwind makes dark mode effortless: prefix any utility with `dark:` right next to its light-mode counterpart:
- Background: `bg-white dark:bg-slate-900`
- Text: `text-slate-900 dark:text-slate-100`
- Borders: `border-slate-200 dark:border-slate-700`
=== task
Add dark mode styling to `.panel`, `<h2>`, and `<p>`:
1. On `.panel`: keep light styles and add `dark:bg-slate-900` and `dark:border-slate-700`.
2. On `<h2>`: keep `text-slate-900` and add `dark:text-white`.
3. On `<p class="desc">`: add `dark:text-slate-300`.
=== hint
Place each `dark:*` utility directly beside its light-mode class in `class="..."`.
=== starter
<article class="panel p-6 rounded-2xl bg-white border border-slate-200">
  <h2 class="text-xl font-bold text-slate-900">Workspace Theme</h2>
  <p class="desc mt-2 text-slate-600">Adapts automatically between light and dark palettes.</p>
</article>
=== solution
<article class="panel p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
  <h2 class="text-xl font-bold text-slate-900 dark:text-white">Workspace Theme</h2>
  <p class="desc mt-2 text-slate-600 dark:text-slate-300">Adapts automatically between light and dark palettes.</p>
</article>
=== tests
expr | Panel specifies dark slate-900 bg and slate-700 border | color(twProp(".panel", "background-color", "dark")) === "#0f172a" && color(twProp(".panel", "border-color", "dark")) === "#334155"
expr | Heading switches to white and description to slate-300 in dark mode | color(twProp("h2", "color", "dark")) === "#ffffff" && color(twProp(".desc", "color", "dark")) === "#cbd5e1"
