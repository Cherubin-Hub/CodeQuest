---
title: Step 1: Page Header & Container
kind: theory_practice
xp: 15
---
=== theory
Over the next 4 steps you'll build a clean **SaaS Pricing Section** from top to bottom using only Tailwind utilities! First up: a centered shell and typographic header.
=== task
Style the outer `.pricing-section` and header:
1. On `<section class="pricing-section">`: add `max-w-5xl`, `mx-auto`, `px-4`, and `py-12`.
2. On `<header class="pricing-header">`: add `text-center`, `max-w-2xl`, `mx-auto`, and `space-y-3`.
3. On `<h1>`: add `text-3xl md:text-4xl`, `font-extrabold`, and `text-slate-900`.
=== hint
Apply `max-w-5xl mx-auto px-4 py-12` on `.pricing-section` and `text-center max-w-2xl mx-auto space-y-3` on `.pricing-header`.
=== starter
<section class="pricing-section">
  <header class="pricing-header">
    <p class="text-sm font-semibold uppercase tracking-wider text-sky-600">Pricing</p>
    <h1>Plans that grow with your team</h1>
    <p class="text-slate-600">Start free, upgrade when you need shared workspaces.</p>
  </header>
</section>
=== solution
<section class="pricing-section max-w-5xl mx-auto px-4 py-12">
  <header class="pricing-header text-center max-w-2xl mx-auto space-y-3">
    <p class="text-sm font-semibold uppercase tracking-wider text-sky-600">Pricing</p>
    <h1 class="text-3xl md:text-4xl font-extrabold text-slate-900">Plans that grow with your team</h1>
    <p class="text-slate-600">Start free, upgrade when you need shared workspaces.</p>
  </header>
</section>
=== tests
expr | Section uses centered max-w-5xl container with py-12 | twProp(".pricing-section", "max-width") === "64rem" && twProp(".pricing-section", "margin-left") === "auto" && twProp(".pricing-section", "padding-top") === "3rem"
expr | Header is centered and spaced; title scales at md | twProp(".pricing-header", "text-align") === "center" && twProp("h1", "font-size") === "1.875rem" && twProp("h1", "font-size", "md") === "2.25rem" && twProp("h1", "font-weight") === "800"
