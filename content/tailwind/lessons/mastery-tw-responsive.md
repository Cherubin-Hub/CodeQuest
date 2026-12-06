---
title: Challenge: Responsive Hero Section
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine responsive layout switching, typography scaling, spacing, and mobile-hidden controls into a polished **Responsive Hero Section**.
=== task
Style the page shell and hero:
1. `.hero`: `max-w-5xl mx-auto p-6 md:p-12 flex flex-col md:flex-row items-center gap-8`.
2. `h1`: `text-3xl md:text-5xl font-extrabold text-slate-900`.
3. `.actions`: `flex flex-col sm:flex-row gap-3`.
4. `.preview-badge`: `hidden lg:block bg-sky-100 text-sky-800 px-3 py-1 rounded-full text-sm`.
=== hint
Put `flex-col sm:flex-row` on `.actions` so buttons stack vertically on narrow phones and sit side by side from `sm:` (`640px`) upward.
=== starter
<section class="hero">
  <div class="space-y-4">
    <span class="preview-badge">v4 Ready</span>
    <h1>Build Fast Interfaces</h1>
    <div class="actions">
      <button class="bg-sky-600 text-white px-5 py-2.5 rounded-lg">Start Learning</button>
      <button class="border border-slate-300 px-5 py-2.5 rounded-lg">Browse Tracks</button>
    </div>
  </div>
</section>
=== solution
<section class="hero max-w-5xl mx-auto p-6 md:p-12 flex flex-col md:flex-row items-center gap-8">
  <div class="space-y-4">
    <span class="preview-badge hidden lg:block bg-sky-100 text-sky-800 px-3 py-1 rounded-full text-sm">v4 Ready</span>
    <h1 class="text-3xl md:text-5xl font-extrabold text-slate-900">Build Fast Interfaces</h1>
    <div class="actions flex flex-col sm:flex-row gap-3">
      <button class="bg-sky-600 text-white px-5 py-2.5 rounded-lg">Start Learning</button>
      <button class="border border-slate-300 px-5 py-2.5 rounded-lg">Browse Tracks</button>
    </div>
  </div>
</section>
=== tests
expr | Hero switches from column to row at md with scaled padding | twProp(".hero", "flex-direction") === "column" && twProp(".hero", "flex-direction", "md") === "row" && twProp(".hero", "padding") === "1.5rem" && twProp(".hero", "padding", "md") === "3rem"
expr | Title scales at md and preview badge shows only on lg | twProp("h1", "font-size") === "1.875rem" && twProp("h1", "font-size", "md") === "3rem" && twProp(".preview-badge", "display") === "none" && twProp(".preview-badge", "display", "lg") === "block"
expr | Action buttons stack on mobile and switch to row at sm | twProp(".actions", "flex-direction") === "column" && twProp(".actions", "flex-direction", "sm") === "row"
