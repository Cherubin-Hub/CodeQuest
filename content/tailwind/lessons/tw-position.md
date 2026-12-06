---
title: Relative, Absolute & Insets
kind: theory_practice
xp: 10
---
=== theory
Position overlays, corner badges, and full-bleed backdrops in Tailwind using:
- Parent: `relative`
- Child overlay: `absolute` + edge offsets `top-3 right-3`, `bottom-4 left-4`, or `inset-0` (all four sides `0px`)
=== task
Position `.corner-tag` inside `.media-card` and `.scrim` across the full card:
1. Mark `.media-card` as `relative`.
2. Give `.corner-tag` `absolute`, `top-3`, and `right-3`.
3. Give `.scrim` `absolute`, `inset-0`, and `bg-slate-900/40`.
=== hint
`inset-0` sets `inset: 0px` cleanly across top, right, bottom, and left!
=== starter
<div class="media-card rounded-xl bg-slate-200 h-48">
  <div class="scrim"></div>
  <span class="corner-tag bg-amber-400 text-slate-900 text-xs font-bold px-2.5 py-1 rounded-full">HD</span>
</div>
=== solution
<div class="media-card relative rounded-xl bg-slate-200 h-48">
  <div class="scrim absolute inset-0 bg-slate-900/40"></div>
  <span class="corner-tag absolute top-3 right-3 bg-amber-400 text-slate-900 text-xs font-bold px-2.5 py-1 rounded-full">HD</span>
</div>
=== tests
expr | Media card establishes relative positioning context | twProp(".media-card", "position") === "relative"
expr | Corner tag pins top-3 right-3 and scrim uses inset-0 | twProp(".corner-tag", "position") === "absolute" && twProp(".corner-tag", "top") === "0.75rem" && twProp(".corner-tag", "right") === "0.75rem" && twProp(".scrim", "position") === "absolute" && twProp(".scrim", "inset") === "0px"
