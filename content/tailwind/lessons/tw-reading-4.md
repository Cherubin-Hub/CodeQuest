---
title: Extend a Sidebar + Content Shell
kind: theory_practice
xp: 15
---
=== theory
A working dashboard shell already exists with a sticky topbar and flex sidebar. Your job: extend it with a responsive 2-column activity section and a highlighted status banner without disturbing existing classes.
=== task
Add the missing Tailwind classes inside `<main class="content">`:
1. On `<section class="activity-grid">`: add `grid`, `grid-cols-1`, `md:grid-cols-2`, and `gap-6`.
2. On `<article class="alert-box">`: add `md:col-span-2`, `p-4`, `rounded-xl`, `bg-amber-50`, `border`, and `border-amber-200`.
=== hint
Notice `md:col-span-2` lets `.alert-box` stretch cleanly across both grid columns on tablets and desktops while staying normal on phones!
=== starter
<div class="min-h-screen flex bg-slate-50">
  <aside class="hidden md:flex flex-col w-60 bg-slate-900 text-white p-6">Menu</aside>
  <main class="content flex-1 p-6">
    <section class="activity-grid">
      <div class="p-5 bg-white rounded-xl border border-slate-200">Commits Today: 14</div>
      <div class="p-5 bg-white rounded-xl border border-slate-200">Open PRs: 3</div>
      <article class="alert-box">Scheduled maintenance Sunday at 02:00 UTC.</article>
    </section>
  </main>
</div>
=== solution
<div class="min-h-screen flex bg-slate-50">
  <aside class="hidden md:flex flex-col w-60 bg-slate-900 text-white p-6">Menu</aside>
  <main class="content flex-1 p-6">
    <section class="activity-grid grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="p-5 bg-white rounded-xl border border-slate-200">Commits Today: 14</div>
      <div class="p-5 bg-white rounded-xl border border-slate-200">Open PRs: 3</div>
      <article class="alert-box md:col-span-2 p-4 rounded-xl bg-amber-50 border border-amber-200">Scheduled maintenance Sunday at 02:00 UTC.</article>
    </section>
  </main>
</div>
=== tests
expr | Activity grid shifts from 1 column to 2 columns at md | twProp(".activity-grid", "display") === "grid" && twProp(".activity-grid", "grid-template-columns") === "repeat(1, minmax(0, 1fr))" && twProp(".activity-grid", "grid-template-columns", "md") === "repeat(2, minmax(0, 1fr))"
expr | Alert box spans 2 columns at md with amber-50 tint | twProp(".alert-box", "grid-column", "md") === "span 2 / span 2" && color(twProp(".alert-box", "background-color")) === "#fffbeb" && twProp(".alert-box", "border-radius") === "0.75rem"
