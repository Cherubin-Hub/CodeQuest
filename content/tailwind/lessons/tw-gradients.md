---
title: Gradients
kind: theory_practice
xp: 10
---
=== theory
Tailwind builds smooth linear gradients by pairing a direction class with color stops:
- Direction: `bg-gradient-to-r` (or `bg-linear-to-r` in v4), `bg-gradient-to-br`
- Stops: `from-sky-500`, optional `via-indigo-500`, `to-purple-600`
=== task
Give `.hero-banner` a vivid left-to-right gradient and styled badge:
1. Add `bg-gradient-to-r`, `from-sky-500`, and `to-indigo-600` on `.hero-banner` (plus `text-white p-8 rounded-2xl`).
=== hint
Combine `bg-gradient-to-r from-sky-500 to-indigo-600` right on `.hero-banner`.
=== starter
<section class="hero-banner text-white p-8 rounded-2xl">
  <h1 class="text-3xl font-extrabold">Gradient Hero</h1>
</section>
=== solution
<section class="hero-banner bg-gradient-to-r from-sky-500 to-indigo-600 text-white p-8 rounded-2xl">
  <h1 class="text-3xl font-extrabold">Gradient Hero</h1>
</section>
=== tests
expr | Hero banner defines linear-gradient background and from/to stops | !!twProp(".hero-banner", "background-image") && color(twProp(".hero-banner", "--tw-gradient-from")) === "#0ea5e9" && color(twProp(".hero-banner", "--tw-gradient-to")) === "#4f46e5"
