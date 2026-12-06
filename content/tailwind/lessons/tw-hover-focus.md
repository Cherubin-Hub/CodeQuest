---
title: Hover, Focus & Active States
kind: theory_practice
xp: 10
---
=== theory
Prefix any utility with a pseudo-class variant to style interactive feedback:
- `hover:bg-sky-600` changes background on mouse hover
- `focus:ring-2` and `focus:outline-none` give keyboard users clean focus styling
- `active:scale-95` nudges a button slightly inward while pressed
=== task
Add interactive states to `.cta-btn` and `.email-input`:
1. On `.cta-btn`: base `bg-sky-500 text-white px-4 py-2 rounded-lg`, plus `hover:bg-sky-600`, `active:scale-95`, and `focus:ring-2`.
2. On `.email-input`: base `border border-slate-300 rounded-lg px-3 py-2`, plus `focus:outline-none` and `focus:border-sky-500`.
=== hint
Notice variants compose cleanly — add `hover:bg-sky-600 focus:ring-2 active:scale-95` directly on `<button>`.
=== starter
<form class="space-y-3">
  <input class="email-input border border-slate-300 rounded-lg px-3 py-2" type="email" placeholder="you@example.com" />
  <button class="cta-btn bg-sky-500 text-white px-4 py-2 rounded-lg">Subscribe</button>
</form>
=== solution
<form class="space-y-3">
  <input class="email-input border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-sky-500" type="email" placeholder="you@example.com" />
  <button class="cta-btn bg-sky-500 text-white px-4 py-2 rounded-lg hover:bg-sky-600 focus:ring-2 active:scale-95">Subscribe</button>
</form>
=== tests
expr | Button defines hover bg, focus ring, and active scale | color(twProp(".cta-btn", "background-color", "hover")) === "#0284c7" && twProp(".cta-btn", "transform", "active") === "scale(0.95)" && hasClass(".cta-btn", "focus:ring-2")
expr | Email input clears outline and turns sky-500 on focus | hasClass(".email-input", "focus:outline-none") && color(twProp(".email-input", "border-color", "focus")) === "#0ea5e9"
