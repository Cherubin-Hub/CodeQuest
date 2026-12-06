---
title: Borders & Sides
kind: theory_practice
xp: 10
---
=== theory
Tailwind separates border width, style, and color into composable classes:
- `border` adds `1px solid`, while `border-2` or `border-4` thickens it
- Side-specific borders: `border-t`, `border-b`, `border-l-4`
- Style & color: `border-dashed`, `border-slate-200`, `border-sky-500`
=== task
Style the `.callout` and `.divider`:
1. On `.callout`, add `border`, `border-l-4`, `border-sky-500`, and `bg-sky-50`.
2. On `.dropzone`, add `border-2`, `border-dashed`, and `border-slate-300`.
=== hint
Notice `border-l-4` overrides just the left width to `4px` while `border` gives `1px` on the remaining sides!
=== starter
<aside class="callout">Tip: Keep utilities sorted cleanly.</aside>
<div class="dropzone">Drop files here</div>
=== solution
<aside class="callout border border-l-4 border-sky-500 bg-sky-50">Tip: Keep utilities sorted cleanly.</aside>
<div class="dropzone border-2 border-dashed border-slate-300">Drop files here</div>
=== tests
expr | Callout has 4px left border and sky-500 color | twProp(".callout", "border-width") === "1px" && twProp(".callout", "border-left-width") === "4px" && color(twProp(".callout", "border-color")) === "#0ea5e9"
expr | Dropzone has 2px dashed slate-300 border | twProp(".dropzone", "border-width") === "2px" && twProp(".dropzone", "border-style") === "dashed" && color(twProp(".dropzone", "border-color")) === "#cbd5e1"
