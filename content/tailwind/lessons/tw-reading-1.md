---
title: Reading a Dashboard Layout
kind: theory_practice
xp: 10
---
=== theory
Reading someone else's Tailwind HTML gets easy once you scan classes by category:
1. Layout (`flex`, `grid`, `grid-cols-*`)
2. Sizing & spacing (`w-64`, `p-6`, `gap-6`)
3. Visual style (`bg-*`, `border`, `rounded-xl`)

Right now `.shell` holds a `sidebar` and `main` stacked as ordinary block elements instead of sitting side-by-side.
=== task
Read the starter layout and upgrade `.shell` + `.sidebar` + `.content`:
1. Make `.shell` `min-h-screen flex`.
2. Give `.sidebar` fixed width `w-64 shrink-0 bg-slate-900 text-white p-6`.
3. Give `.content` `flex-1 bg-slate-50 p-8`.
=== hint
Adding `flex` on `.shell`, `w-64 shrink-0` on `.sidebar`, and `flex-1` on `.content` creates the classic fixed-sidebar dashboard shell.
=== starter
<div class="shell">
  <aside class="sidebar">
    <h2 class="font-bold text-lg">Analytics</h2>
  </aside>
  <main class="content">
    <h1 class="text-2xl font-bold">Overview</h1>
  </main>
</div>
=== solution
<div class="shell min-h-screen flex">
  <aside class="sidebar w-64 shrink-0 bg-slate-900 text-white p-6">
    <h2 class="font-bold text-lg">Analytics</h2>
  </aside>
  <main class="content flex-1 bg-slate-50 p-8">
    <h1 class="text-2xl font-bold">Overview</h1>
  </main>
</div>
=== tests
expr | Shell is min-h-screen flex | twProp(".shell", "min-height") === "100vh" && twProp(".shell", "display") === "flex"
expr | Sidebar stays fixed 16rem with shrink-0 | twProp(".sidebar", "width") === "16rem" && twProp(".sidebar", "flex-shrink") === "0" && color(twProp(".sidebar", "background-color")) === "#0f172a"
expr | Content area expands with flex-1 | twProp(".content", "flex") === "1 1 0%" && twProp(".content", "padding") === "2rem"
