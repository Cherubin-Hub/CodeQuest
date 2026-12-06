---
title: Color Palette & Opacity
kind: theory_practice
xp: 10
---
=== theory
Tailwind ships a curated color palette (`slate`, `sky`, `emerald`, `rose`, `amber`, ...) with numeric shades from `50` (lightest) to `950` (darkest):
- Background: `bg-slate-900`
- Text: `text-white`, `text-slate-300`
- Opacity modifier: append `/75` or `/20`, e.g. `bg-sky-500/20`
=== task
Style the `.banner` card and its `.badge`:
1. On `.banner`, set a dark slate background `bg-slate-900` and white text `text-white`.
2. On `.badge`, give it a translucent sky background `bg-sky-500/20` and light sky text `text-sky-300`.
=== hint
Notice `/20` turns `#0ea5e9` into `rgb(14 165 233 / 0.2)` automatically!
=== starter
<section class="banner">
  <span class="badge">New Release</span>
  <h2>Tailwind v4 Utilities</h2>
</section>
=== solution
<section class="banner bg-slate-900 text-white">
  <span class="badge bg-sky-500/20 text-sky-300">New Release</span>
  <h2>Tailwind v4 Utilities</h2>
</section>
=== tests
expr | Banner has slate-900 background and white text | color(twProp(".banner", "background-color")) === "#0f172a" && color(twProp(".banner", "color")) === "#ffffff"
expr | Badge has sky-500 at 20% opacity and sky-300 text | color(twProp(".badge", "background-color")) === "#0ea5e9" && alpha(twProp(".badge", "background-color")) === 0.2 && color(twProp(".badge", "color")) === "#7dd3fc"
