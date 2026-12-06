---
title: Utility-First Styling
kind: theory_practice
xp: 10
---
=== theory
Instead of inventing class names and switching to a separate CSS file, **Tailwind CSS** gives you small, single-purpose **utility classes** directly on HTML elements:
- `text-3xl` sets `font-size: 1.875rem`
- `font-bold` sets `font-weight: 700`
- `text-sky-600` sets a sky-blue text color

Combine them cleanly inside `class="..."`.
=== task
Style the `<h1>` element using Tailwind utilities so it has:
1. Extra-large text (`text-3xl`)
2. Bold weight (`font-bold`)
3. Sky-600 text color (`text-sky-600`)
=== hint
Add `class="text-3xl font-bold text-sky-600"` on `<h1>`.
=== starter
<main>
  <h1>Welcome to Tailwind CSS</h1>
  <p>Style directly in your HTML markup.</p>
</main>
=== solution
<main>
  <h1 class="text-3xl font-bold text-sky-600">Welcome to Tailwind CSS</h1>
  <p>Style directly in your HTML markup.</p>
</main>
=== tests
nocode | Uses utilities without custom <style> tags | /<style/i
expr | Heading uses text-3xl font-size | twProp("h1", "font-size") === "1.875rem"
expr | Heading uses bold weight and sky-600 color | twProp("h1", "font-weight") === "700" && color(twProp("h1", "color")) === "#0284c7"
