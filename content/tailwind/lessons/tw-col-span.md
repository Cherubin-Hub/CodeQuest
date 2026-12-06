---
title: Spanning Columns & Rows
kind: theory_practice
xp: 10
---
=== theory
Make featured cards stand out inside a grid by spanning tracks:
- `col-span-2` spans 2 columns (`grid-column: span 2 / span 2`)
- `col-span-full` spans all columns edge-to-edge (`1 / -1`)
- `row-span-2` spans 2 rows vertically
=== task
Inside this 3-column grid `.bento`:
1. Make `.hero-tile` span 2 columns (`col-span-2`) and 2 rows (`row-span-2`).
2. Make `.footer-banner` span the full row (`col-span-full`).
=== hint
Put `col-span-2 row-span-2` on `.hero-tile` and `col-span-full` on `.footer-banner`.
=== starter
<div class="bento grid grid-cols-3 gap-4">
  <article class="hero-tile p-6 bg-sky-50">Main Chart</article>
  <article class="p-4 bg-white">Top Region</article>
  <article class="p-4 bg-white">Active Users</article>
  <div class="footer-banner p-4 bg-slate-900 text-white">Weekly Digest Ready</div>
</div>
=== solution
<div class="bento grid grid-cols-3 gap-4">
  <article class="hero-tile col-span-2 row-span-2 p-6 bg-sky-50">Main Chart</article>
  <article class="p-4 bg-white">Top Region</article>
  <article class="p-4 bg-white">Active Users</article>
  <div class="footer-banner col-span-full p-4 bg-slate-900 text-white">Weekly Digest Ready</div>
</div>
=== tests
expr | Hero tile spans 2 columns and 2 rows | twProp(".hero-tile", "grid-column") === "span 2 / span 2" && twProp(".hero-tile", "grid-row") === "span 2 / span 2"
expr | Footer banner spans full grid width | twProp(".footer-banner", "grid-column") === "1 / -1"
