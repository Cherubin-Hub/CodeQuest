---
title: Refactor Repeating Utilities With @apply
kind: theory_practice
xp: 15
---
=== theory
Tailwind shines directly in HTML — until 6 identical buttons copy the exact same 7-utility string across a page. When a component pattern stabilizes, extracting a tiny `.pill-btn` rule with `@apply` eliminates duplication while keeping Tailwind's design tokens.
=== task
Refactor the 3 repeated `<button>` tags into a shared `.pill-btn` class:
1. Inside `<style>`, define `.pill-btn { @apply px-4 py-1.5 rounded-full text-sm font-semibold bg-slate-100 text-slate-800 hover:bg-sky-500 hover:text-white transition; }`.
2. Replace the repeated inline utilities on all three `<button>` elements with `class="pill-btn"` (keep `.pill-btn` on each).
=== hint
Define `.pill-btn` in `<style>` using `@apply`, then simplify each `<button>` to `class="pill-btn"`.
=== starter
<style>
  /* Extract .pill-btn using @apply */
</style>

<div class="filters flex gap-2 p-4">
  <button class="px-4 py-1.5 rounded-full text-sm font-semibold bg-slate-100 text-slate-800 hover:bg-sky-500 hover:text-white transition">All</button>
  <button class="px-4 py-1.5 rounded-full text-sm font-semibold bg-slate-100 text-slate-800 hover:bg-sky-500 hover:text-white transition">Active</button>
  <button class="px-4 py-1.5 rounded-full text-sm font-semibold bg-slate-100 text-slate-800 hover:bg-sky-500 hover:text-white transition">Archived</button>
</div>
=== solution
<style>
  .pill-btn {
    @apply px-4 py-1.5 rounded-full text-sm font-semibold bg-slate-100 text-slate-800 hover:bg-sky-500 hover:text-white transition;
  }
</style>

<div class="filters flex gap-2 p-4">
  <button class="pill-btn">All</button>
  <button class="pill-btn">Active</button>
  <button class="pill-btn">Archived</button>
</div>
=== tests
expr | All 3 buttons share .pill-btn without duplicated utility strings | count("button.pill-btn") === 3 && $$("button").every((b) => classes(b).length === 1)
expr | .pill-btn rule compiles rounded-full and slate-100 background via @apply | css(".pill-btn", "border-radius") === "9999px" && color(css(".pill-btn", "background-color")) === "#f1f5f9" && css(".pill-btn", "font-weight") === "600"
