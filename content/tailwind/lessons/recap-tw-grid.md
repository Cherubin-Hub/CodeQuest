---
title: Recap: Bento Feature Grid
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine `grid-cols-*`, `gap-*`, `col-span-*`, and utility cards to assemble a clean **Bento Feature Grid**.
=== task
Style the `.bento` showcase:
1. `.bento`: `grid`, `grid-cols-3`, `gap-6`, `max-w-4xl`, `mx-auto`.
2. `.spotlight`: `col-span-2`, `p-6`, `rounded-2xl`, `bg-slate-900`, `text-white`.
3. `.tile` cards: `p-6`, `rounded-2xl`, `bg-white`, `border`, `border-slate-200`.
4. `.wide-strip`: `col-span-full`, `p-4`, `rounded-xl`, `bg-sky-50`.
=== hint
Apply `.tile` styles uniformly across both compact cards and keep `.spotlight` and `.wide-strip` spanning properly inside the 3-column grid.
=== starter
<section class="bento">
  <div class="spotlight">Instant Utility Compilation</div>
  <div class="tile">Design Tokens</div>
  <div class="tile">Dark Mode Ready</div>
  <div class="tile">Tiny Output</div>
  <div class="wide-strip">Trusted by frontend teams everywhere</div>
</section>
=== solution
<section class="bento grid grid-cols-3 gap-6 max-w-4xl mx-auto">
  <div class="spotlight col-span-2 p-6 rounded-2xl bg-slate-900 text-white">Instant Utility Compilation</div>
  <div class="tile p-6 rounded-2xl bg-white border border-slate-200">Design Tokens</div>
  <div class="tile p-6 rounded-2xl bg-white border border-slate-200">Dark Mode Ready</div>
  <div class="tile p-6 rounded-2xl bg-white border border-slate-200">Tiny Output</div>
  <div class="wide-strip col-span-full p-4 rounded-xl bg-sky-50">Trusted by frontend teams everywhere</div>
</section>
=== tests
expr | Bento is a centered 3-column grid | twProp(".bento", "display") === "grid" && twProp(".bento", "grid-template-columns") === "repeat(3, minmax(0, 1fr))" && twProp(".bento", "max-width") === "56rem"
expr | Spotlight spans 2 columns and wide strip spans full width | twProp(".spotlight", "grid-column") === "span 2 / span 2" && color(twProp(".spotlight", "background-color")) === "#0f172a" && twProp(".wide-strip", "grid-column") === "1 / -1"
expr | Feature tiles share rounded-2xl white card styles | count(".tile") === 3 && twProp(".tile", "border-radius") === "1rem" && twProp(".tile", "padding") === "1.5rem"
