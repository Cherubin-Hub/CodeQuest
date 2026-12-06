---
title: Recap: Themeable Sign-In Card
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine styled form controls, `dark:` variants, and a custom `@theme` token into a **Themeable Sign-In Card**.
=== task
Complete the sign-in form:
1. Inside `<style>`, define `@theme { --color-accent: #0ea5e9; }`.
2. On `.card`: `max-w-sm mx-auto p-6 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700`.
3. On both `<input class="field">` elements: `w-full rounded-lg border px-3 py-2 border-slate-300 dark:border-slate-700 focus:outline-none focus:border-accent`.
4. On `<button class="submit">`: `w-full py-2.5 rounded-lg bg-accent text-white font-semibold hover:opacity-90`.
=== hint
Notice `focus:border-accent` and `bg-accent` both resolve automatically from `--color-accent` in `@theme`!
=== starter
<style>
  @theme {
    /* Define --color-accent: #0ea5e9; */
  }
</style>

<form class="card">
  <h2 class="text-xl font-bold text-slate-900 dark:text-white">Sign in</h2>
  <input class="field mt-4" type="email" placeholder="Email" />
  <input class="field mt-3" type="password" placeholder="Password" />
  <button class="submit mt-4">Continue</button>
</form>
=== solution
<style>
  @theme {
    --color-accent: #0ea5e9;
  }
</style>

<form class="card max-w-sm mx-auto p-6 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
  <h2 class="text-xl font-bold text-slate-900 dark:text-white">Sign in</h2>
  <input class="field w-full rounded-lg border px-3 py-2 border-slate-300 dark:border-slate-700 focus:outline-none focus:border-accent mt-4" type="email" placeholder="Email" />
  <input class="field w-full rounded-lg border px-3 py-2 border-slate-300 dark:border-slate-700 focus:outline-none focus:border-accent mt-3" type="password" placeholder="Password" />
  <button class="submit w-full py-2.5 rounded-lg bg-accent text-white font-semibold hover:opacity-90 mt-4">Continue</button>
</form>
=== tests
expr | Custom @theme token --color-accent is #0ea5e9 | color(cssVar("--color-accent")) === "#0ea5e9"
expr | Card supports light and dark surface & borders | twProp(".card", "border-radius") === "1rem" && color(twProp(".card", "background-color", "dark")) === "#0f172a" && color(twProp(".card", "border-color", "dark")) === "#334155"
expr | Fields and submit button wire focus:border-accent and bg-accent | $$(".field").every((el) => twProp(el, "width") === "100%" && color(twProp(el, "border-color", "focus")) === "#0ea5e9") && color(twProp(".submit", "background-color")) === "#0ea5e9"
