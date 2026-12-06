---
title: Mobile-First Breakpoints
kind: theory_practice
xp: 10
---
=== theory
Tailwind uses **mobile-first** responsive prefixes: unprefixed utilities target phones and all screen sizes, while `sm:`, `md:`, `lg:`, `xl:`, and `2xl:` apply at a minimum viewport width and above:
- `sm:` → `@media (min-width: 640px)`
- `md:` → `@media (min-width: 768px)`
- `lg:` → `@media (min-width: 1024px)`
- `xl:` → `@media (min-width: 1280px)`
=== task
Update `.box` so its background starts slate on phones and turns sky blue on tablets (`md:`) and indigo on desktops (`lg:`):
1. Set base `bg-slate-800`.
2. Add `md:bg-sky-600` and `lg:bg-indigo-600`.
=== hint
Place `bg-slate-800 md:bg-sky-600 lg:bg-indigo-600` directly in `class="..."`.
=== starter
<div class="box p-6 text-white">Responsive Background</div>
=== solution
<div class="box bg-slate-800 md:bg-sky-600 lg:bg-indigo-600 p-6 text-white">Responsive Background</div>
=== tests
expr | Base background is slate-800 | color(twProp(".box", "background-color")) === "#1e293b"
expr | Tablet (md) shifts to sky-600 and desktop (lg) to indigo-600 | color(twProp(".box", "background-color", "md")) === "#0284c7" && color(twProp(".box", "background-color", "lg")) === "#4f46e5"
expr | Compiles min-width media queries for 768px and 1024px | mediaRules().some((m) => m.includes("768px")) && mediaRules().some((m) => m.includes("1024px"))
