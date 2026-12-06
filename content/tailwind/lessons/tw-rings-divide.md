---
title: Rings & Dividers
kind: theory_practice
xp: 10
---
=== theory
Two subtle helpers complete UI polish without manual selectors:
- **Rings** draw crisp focus outlines via `box-shadow`: `ring-2 ring-sky-500`
- **Dividers** draw lines between stacked children from the parent: `divide-y divide-slate-200`
=== task
Style the `.checklist` and `.active-btn`:
1. On `<ul class="checklist">`, add `divide-y` and `divide-slate-200`.
2. On `<button class="active-btn">`, add `ring-2` and `ring-sky-500`.
=== hint
Put both `divide-y` and `divide-slate-200` directly on the `<ul>` parent!
=== starter
<ul class="checklist">
  <li class="py-2">Install dependencies</li>
  <li class="py-2">Run tests</li>
</ul>
<button class="active-btn px-4 py-2 rounded-lg">Selected Option</button>
=== solution
<ul class="checklist divide-y divide-slate-200">
  <li class="py-2">Install dependencies</li>
  <li class="py-2">Run tests</li>
</ul>
<button class="active-btn ring-2 ring-sky-500 px-4 py-2 rounded-lg">Selected Option</button>
=== tests
expr | Checklist divides children with 1px slate-200 lines | twProp(".checklist", "border-top-width") === "1px" && color(twProp(".checklist", "border-color")) === "#e2e8f0"
expr | Active button has sky-500 focus ring | hasClass(".active-btn", "ring-2") && color(twProp(".active-btn", "--tw-ring-color")) === "#0ea5e9"
