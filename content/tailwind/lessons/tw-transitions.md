---
title: Transitions & Transforms
kind: theory_practice
xp: 10
---
=== theory
Smooth out hover and focus state changes with Tailwind's transition + transform helpers:
- `transition` or `transition-all` + `duration-200` + `ease-out`
- Transforms: `hover:-translate-y-1`, `hover:scale-105`, `rotate-45`
- Pointer feedback: `cursor-pointer`
=== task
Give `.feature-card` smooth elevation motion on hover:
1. Add `transition`, `duration-200`, `ease-out`, and `cursor-pointer`.
2. Add `hover:-translate-y-1` and `hover:shadow-lg`.
=== hint
Notice negative translate utilities start with `-`: `hover:-translate-y-1` sets `transform: translateY(-0.25rem)` on hover!
=== starter
<article class="feature-card p-6 bg-white rounded-xl border border-slate-200 shadow-sm">
  <h3>Edge Caching</h3>
  <p>Sub-20ms global responses.</p>
</article>
=== solution
<article class="feature-card p-6 bg-white rounded-xl border border-slate-200 shadow-sm transition duration-200 ease-out cursor-pointer hover:-translate-y-1 hover:shadow-lg">
  <h3>Edge Caching</h3>
  <p>Sub-20ms global responses.</p>
</article>
=== tests
expr | Card defines transition, 200ms duration, ease-out, cursor-pointer | !!twProp(".feature-card", "transition-property") && twProp(".feature-card", "transition-duration") === "200ms" && twProp(".feature-card", "cursor") === "pointer"
expr | Hover lifts card upward and elevates shadow | twProp(".feature-card", "transform", "hover") === "translatey(-0.25rem)" && hasClass(".feature-card", "hover:shadow-lg")
