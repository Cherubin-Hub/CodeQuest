---
title: Responsive Spacing & Type
kind: theory_practice
xp: 10
---
=== theory
Give big headlines and containers generous breathing room on large monitors without cramping phones:
- `p-4 md:p-8 lg:p-12`
- `text-2xl md:text-4xl lg:text-5xl`
=== task
Scale the hero section smoothly across screen sizes:
1. On `.hero`: `p-4`, `md:p-8`, `lg:p-12`.
2. On `<h1>`: `text-2xl`, `md:text-4xl`, `lg:text-5xl`, and `font-bold`.
=== hint
Notice how every property scales upward: `1rem` → `2rem` → `3rem` for padding, `1.5rem` → `2.25rem` → `3rem` for font size.
=== starter
<section class="hero bg-slate-900 text-white">
  <h1>Ship UI in Half the Time</h1>
</section>
=== solution
<section class="hero p-4 md:p-8 lg:p-12 bg-slate-900 text-white">
  <h1 class="text-2xl md:text-4xl lg:text-5xl font-bold">Ship UI in Half the Time</h1>
</section>
=== tests
expr | Hero padding scales across base, md, and lg | twProp(".hero", "padding") === "1rem" && twProp(".hero", "padding", "md") === "2rem" && twProp(".hero", "padding", "lg") === "3rem"
expr | Heading size scales from text-2xl to md:text-4xl to lg:text-5xl | twProp("h1", "font-size") === "1.5rem" && twProp("h1", "font-size", "md") === "2.25rem" && twProp("h1", "font-size", "lg") === "3rem"
