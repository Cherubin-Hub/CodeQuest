---
title: Challenge: Featured Media Card
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine gradients, `relative`/`absolute` positioning, `overflow-hidden`, `aspect-video`, and `rounded-2xl` into a **Featured Media Card**.
=== task
Style the `.media-card` showcase:
1. `.media-card`: `relative max-w-sm rounded-2xl overflow-hidden shadow-lg`.
2. `.cover`: `w-full aspect-video object-cover bg-gradient-to-br from-sky-500 to-purple-600`.
3. `.live-badge`: `absolute top-3 left-3 bg-rose-600 text-white text-xs font-bold px-2.5 py-1 rounded-full`.
4. `.caption`: `p-4 bg-white`.
=== hint
Notice `.cover` can combine `aspect-video` sizing with a gradient fallback background while `.media-card` clips the corners with `overflow-hidden`.
=== starter
<article class="media-card">
  <div class="cover"></div>
  <span class="live-badge">LIVE</span>
  <div class="caption">
    <h3 class="font-bold text-slate-900">Building With Tailwind v4</h3>
  </div>
</article>
=== solution
<article class="media-card relative max-w-sm rounded-2xl overflow-hidden shadow-lg">
  <div class="cover w-full aspect-video object-cover bg-gradient-to-br from-sky-500 to-purple-600"></div>
  <span class="live-badge absolute top-3 left-3 bg-rose-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">LIVE</span>
  <div class="caption p-4 bg-white">
    <h3 class="font-bold text-slate-900">Building With Tailwind v4</h3>
  </div>
</article>
=== tests
expr | Media card is relative rounded-2xl with overflow-hidden | twProp(".media-card", "position") === "relative" && twProp(".media-card", "border-radius") === "1rem" && twProp(".media-card", "overflow") === "hidden"
expr | Cover is full width 16/9 with sky-to-purple gradient | twProp(".cover", "width") === "100%" && twProp(".cover", "aspect-ratio") === "16 / 9" && !!twProp(".cover", "background-image") && color(twProp(".cover", "--tw-gradient-from")) === "#0ea5e9"
expr | Live badge is pinned top-3 left-3 | twProp(".live-badge", "position") === "absolute" && twProp(".live-badge", "top") === "0.75rem" && twProp(".live-badge", "left") === "0.75rem" && color(twProp(".live-badge", "background-color")) === "#e11d48"
