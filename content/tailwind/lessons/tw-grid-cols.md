---
title: Grid Columns & Gaps
kind: theory_practice
xp: 10
---
=== theory
Two classes spin up an equal-column CSS Grid immediately:
- `grid` sets `display: grid`
- `grid-cols-3` sets `grid-template-columns: repeat(3, minmax(0, 1fr))`
- `gap-6` sets clean `1.5rem` gutters between rows and columns
=== task
Turn `.metrics` into a 3-column grid:
1. Give `.metrics` `grid`, `grid-cols-3`, and `gap-6`.
2. Give each `.stat` card `bg-white`, `p-4`, `rounded-xl`, and `border border-slate-200`.
=== hint
Apply `grid grid-cols-3 gap-6` directly on `.metrics`.
=== starter
<section class="metrics">
  <div class="stat">Users: 12k</div>
  <div class="stat">Uptime: 99.9%</div>
  <div class="stat">Latency: 18ms</div>
</section>
=== solution
<section class="metrics grid grid-cols-3 gap-6">
  <div class="stat bg-white p-4 rounded-xl border border-slate-200">Users: 12k</div>
  <div class="stat bg-white p-4 rounded-xl border border-slate-200">Uptime: 99.9%</div>
  <div class="stat bg-white p-4 rounded-xl border border-slate-200">Latency: 18ms</div>
</section>
=== tests
expr | Metrics container is a 3-column grid with gap-6 | twProp(".metrics", "display") === "grid" && twProp(".metrics", "grid-template-columns") === "repeat(3, minmax(0, 1fr))" && twProp(".metrics", "gap") === "1.5rem"
expr | Stat cards are styled cleanly | count(".stat") === 3 && twProp(".stat", "padding") === "1rem" && twProp(".stat", "border-radius") === "0.75rem"
