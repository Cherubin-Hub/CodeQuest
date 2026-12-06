---
title: Spot the Responsive Breakpoint Bug
kind: theory_practice
xp: 15
---
=== theory
A teammate tried to make a 3-column mobile-friendly grid, plus a mobile menu link bar — but accidentally used unprefixed `grid-cols-3` everywhere and put `hidden` AFTER `md:hidden` logic backwards!
- Mobile-first grids must start with `grid-cols-1`, then escalate (`md:grid-cols-3`).
- Desktop-only nav links start `hidden`, then override with `md:flex`.
=== task
Fix both responsive bugs in the markup:
1. On `.stats-grid`: change base `grid-cols-3` to `grid-cols-1 md:grid-cols-3`.
2. On `.nav-links`: swap its broken visibility classes to `hidden md:flex items-center gap-6`.
=== hint
Remember in Tailwind, unprefixed utilities apply on ALL screen widths unless overridden at a larger breakpoint (`md:`).
=== starter
<header class="flex items-center justify-between p-4">
  <strong>Metrics</strong>
  <nav class="nav-links md:hidden flex items-center gap-6">
    <a href="#">Reports</a><a href="#">Team</a>
  </nav>
</header>
<div class="stats-grid grid grid-cols-3 gap-4 p-4">
  <div class="p-4 bg-white rounded-xl border">Revenue</div>
  <div class="p-4 bg-white rounded-xl border">Churn</div>
  <div class="p-4 bg-white rounded-xl border">NPS</div>
</div>
=== solution
<header class="flex items-center justify-between p-4">
  <strong>Metrics</strong>
  <nav class="nav-links hidden md:flex items-center gap-6">
    <a href="#">Reports</a><a href="#">Team</a>
  </nav>
</header>
<div class="stats-grid grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
  <div class="p-4 bg-white rounded-xl border">Revenue</div>
  <div class="p-4 bg-white rounded-xl border">Churn</div>
  <div class="p-4 bg-white rounded-xl border">NPS</div>
</div>
=== tests
expr | Stats grid starts at 1 column on mobile and shifts to 3 at md | twProp(".stats-grid", "grid-template-columns") === "repeat(1, minmax(0, 1fr))" && twProp(".stats-grid", "grid-template-columns", "md") === "repeat(3, minmax(0, 1fr))"
expr | Nav links hide on mobile and display as flex at md | twProp(".nav-links", "display") === "none" && twProp(".nav-links", "display", "md") === "flex"
