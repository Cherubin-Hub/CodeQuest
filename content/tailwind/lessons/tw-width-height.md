---
title: Width, Height & size-*
kind: theory_practice
xp: 10
---
=== theory
Tailwind provides width (`w-*`), height (`h-*`), and shorthand `size-*` (which sets both `width` and `height` together):
- Fixed scale: `w-64` (`16rem`), `h-12` (`3rem`), `size-10` (`2.5rem` × `2.5rem`)
- Percentages: `w-1/2` (`50%`), `w-full` (`100%`)
- Viewport: `h-screen` (`100vh`)
=== task
Style the layout elements:
1. Make `.sidebar` `w-64` wide.
2. Make `.progress` half-width `w-1/2` and `h-2` tall.
3. Make `.avatar` square using `size-12`.
=== hint
Use `size-12` instead of writing both `w-12` and `h-12`!
=== starter
<div class="layout">
  <aside class="sidebar">Menu</aside>
  <div class="avatar">AL</div>
  <div class="progress"></div>
</div>
=== solution
<div class="layout">
  <aside class="sidebar w-64">Menu</aside>
  <div class="avatar size-12">AL</div>
  <div class="progress w-1/2 h-2"></div>
</div>
=== tests
expr | Sidebar has width w-64 | twProp(".sidebar", "width") === "16rem"
expr | Avatar uses size-12 for 3rem width and height | twProp(".avatar", "width") === "3rem" && twProp(".avatar", "height") === "3rem"
expr | Progress bar uses w-1/2 and h-2 | twProp(".progress", "width") === "50%" && twProp(".progress", "height") === "0.5rem"
