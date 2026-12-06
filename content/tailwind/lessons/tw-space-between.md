---
title: Space Between Children
kind: theory_practice
xp: 10
---
=== theory
When stacking elements vertically or horizontally, repeating `mb-4` or `mr-3` on every child gets noisy. Use `space-y-*` or `space-x-*` on the **parent** container instead:
- `space-y-4` adds `margin-top: 1rem` to every child except the first
- `space-x-3` adds `margin-left: 0.75rem` horizontally
=== task
Space out the stacked list and horizontal tags cleanly:
1. Give `<ul class="stack">` vertical child spacing `space-y-3`.
2. Give `<div class="tags">` horizontal spacing `space-x-2`.
=== hint
Apply `space-y-3` on `.stack` and `space-x-2` on `.tags` — no margin utilities needed on the children!
=== starter
<ul class="stack">
  <li>Build utility pipeline</li>
  <li>Ship responsive cards</li>
  <li>Verify design tokens</li>
</ul>
<div class="tags">
  <span>CSS</span><span>UI</span><span>Fast</span>
</div>
=== solution
<ul class="stack space-y-3">
  <li>Build utility pipeline</li>
  <li>Ship responsive cards</li>
  <li>Verify design tokens</li>
</ul>
<div class="tags space-x-2">
  <span>CSS</span><span>UI</span><span>Fast</span>
</div>
=== tests
expr | Stack uses space-y-3 | hasClass(".stack", "space-y-3") && twProp(".stack", "margin-top") === "0.75rem"
expr | Tags use space-x-2 | hasClass(".tags", "space-x-2") && twProp(".tags", "margin-left") === "0.5rem"
