---
title: Flex & Grid Gaps
kind: theory_practice
xp: 10
---
=== theory
In flexbox and CSS grid, `gap-*` inserts clean gutters between items without extra outer margins:
- `gap-4` sets `gap: 1rem` on both axes
- `gap-x-6` sets `column-gap: 1.5rem`
- `gap-y-2` sets `row-gap: 0.5rem`
=== task
Space out `.pills` and `.chips`:
1. On `.pills`, make it a flex row with uniform `gap-3`.
2. On `.chips`, make it `flex flex-wrap` with `gap-x-4` and `gap-y-2`.
=== hint
Notice `gap-x-4 gap-y-2` uses separate horizontal and vertical spacing tokens.
=== starter
<div class="pills flex">
  <span>React</span><span>Vue</span><span>Tailwind</span>
</div>
<div class="chips flex flex-wrap">
  <span>UI</span><span>CSS</span><span>Flexbox</span><span>Tokens</span>
</div>
=== solution
<div class="pills flex gap-3">
  <span>React</span><span>Vue</span><span>Tailwind</span>
</div>
<div class="chips flex flex-wrap gap-x-4 gap-y-2">
  <span>UI</span><span>CSS</span><span>Flexbox</span><span>Tokens</span>
</div>
=== tests
expr | Pills row has gap-3 | twProp(".pills", "display") === "flex" && twProp(".pills", "gap") === "0.75rem"
expr | Chips container has gap-x-4 and gap-y-2 | twProp(".chips", "column-gap") === "1rem" && twProp(".chips", "row-gap") === "0.5rem"
