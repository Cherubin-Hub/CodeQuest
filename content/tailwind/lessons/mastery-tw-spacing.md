---
title: Challenge: Profile Summary Box
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine colors, spacing, `space-y-*`, `size-*`, and centered `max-w-*` containers to build a clean **Profile Summary Box**.
=== task
Style this markup using only Tailwind utility classes:
1. Outer `.page`: `min-h-screen`, `bg-slate-100`, `p-8`.
2. `.card`: `max-w-md`, `mx-auto`, `bg-white`, `p-6`, and `space-y-4`.
3. `.avatar`: `size-16` square with `bg-sky-500` and `text-white`.
4. `<h2 class="name">`: `text-xl`, `font-bold`, `text-slate-900`.
=== hint
Double-check each element matches the exact scale values (`p-8`, `max-w-md`, `mx-auto`, `size-16`, `space-y-4`).
=== starter
<div class="page">
  <article class="card">
    <div class="avatar">MK</div>
    <h2 class="name">Maya Kim</h2>
    <p>Product Designer crafting accessible design systems.</p>
  </article>
</div>
=== solution
<div class="page min-h-screen bg-slate-100 p-8">
  <article class="card max-w-md mx-auto bg-white p-6 space-y-4">
    <div class="avatar size-16 bg-sky-500 text-white">MK</div>
    <h2 class="name text-xl font-bold text-slate-900">Maya Kim</h2>
    <p>Product Designer crafting accessible design systems.</p>
  </article>
</div>
=== tests
expr | Page fills screen with padding and slate-100 | twProp(".page", "min-height") === "100vh" && twProp(".page", "padding") === "2rem" && color(twProp(".page", "background-color")) === "#f1f5f9"
expr | Card is centered max-w-md with white bg, p-6, and space-y-4 | twProp(".card", "max-width") === "28rem" && twProp(".card", "margin-left") === "auto" && color(twProp(".card", "background-color")) === "#ffffff" && twProp(".card", "padding") === "1.5rem" && hasClass(".card", "space-y-4")
expr | Avatar is size-16 sky-500 and heading is slate-900 bold | twProp(".avatar", "width") === "4rem" && twProp(".avatar", "height") === "4rem" && color(twProp(".avatar", "background-color")) === "#0ea5e9" && twProp(".name", "font-weight") === "700" && color(twProp(".name", "color")) === "#0f172a"
