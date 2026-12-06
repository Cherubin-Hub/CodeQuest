---
title: Sticky Headers, Z-Index & Overflow
kind: theory_practice
xp: 10
---
=== theory
Control scrolling headers, stacking order, and rounded clipping cleanly:
- Sticky bar: `sticky top-0 z-20`
- Clipping images inside rounded cards: `overflow-hidden`
=== task
Update `.topbar` and `.card-shell`:
1. Make `.topbar` `sticky`, `top-0`, and `z-20` with `bg-white/90`.
2. Give `.card-shell` `rounded-2xl` and `overflow-hidden` so children cannot poke past curved corners.
=== hint
Use `overflow-hidden` on `.card-shell` alongside `rounded-2xl`.
=== starter
<header class="topbar bg-white/90 border-b px-6 py-3">Sticky Header</header>
<div class="card-shell rounded-2xl border">
  <div class="h-24 bg-sky-500">Cover Banner</div>
</div>
=== solution
<header class="topbar sticky top-0 z-20 bg-white/90 border-b px-6 py-3">Sticky Header</header>
<div class="card-shell rounded-2xl overflow-hidden border">
  <div class="h-24 bg-sky-500">Cover Banner</div>
</div>
=== tests
expr | Topbar is sticky at top-0 with z-20 | twProp(".topbar", "position") === "sticky" && twProp(".topbar", "top") === "0px" && twProp(".topbar", "z-index") === "20"
expr | Card shell clips overflowing content | twProp(".card-shell", "overflow") === "hidden" && twProp(".card-shell", "border-radius") === "1rem"
