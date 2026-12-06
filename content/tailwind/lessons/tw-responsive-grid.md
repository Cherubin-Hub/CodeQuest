---
title: Responsive Grids
kind: theory_practice
xp: 10
---
=== theory
A classic responsive pattern stacks cards into 1 column on phones, opens to 2 columns on `md:` tablets, and expands to 3 or 4 columns on `lg:` desktops:
`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`
=== task
Turn `.cards` into a responsive grid:
1. Start with `grid grid-cols-1 gap-6`.
2. Escalate to `md:grid-cols-2` and `lg:grid-cols-3`.
=== hint
Notice every breakpoint overrides only `grid-template-columns` while `grid` and `gap-6` remain active everywhere.
=== starter
<section class="cards">
  <article class="p-4 bg-white rounded-xl border">Card 1</article>
  <article class="p-4 bg-white rounded-xl border">Card 2</article>
  <article class="p-4 bg-white rounded-xl border">Card 3</article>
</section>
=== solution
<section class="cards grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <article class="p-4 bg-white rounded-xl border">Card 1</article>
  <article class="p-4 bg-white rounded-xl border">Card 2</article>
  <article class="p-4 bg-white rounded-xl border">Card 3</article>
</section>
=== tests
expr | Grid starts with 1 column and gap-6 | twProp(".cards", "display") === "grid" && twProp(".cards", "grid-template-columns") === "repeat(1, minmax(0, 1fr))" && twProp(".cards", "gap") === "1.5rem"
expr | Expands to 2 columns at md and 3 at lg | twProp(".cards", "grid-template-columns", "md") === "repeat(2, minmax(0, 1fr))" && twProp(".cards", "grid-template-columns", "lg") === "repeat(3, minmax(0, 1fr))"
