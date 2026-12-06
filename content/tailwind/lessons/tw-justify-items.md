---
title: Justify & Align Items
kind: theory_practice
xp: 10
---
=== theory
Align children along both axes with `justify-*` (main axis) and `items-*` (cross axis):
- `justify-between` pushes left and right groups to opposite edges
- `justify-center` centers along the main axis
- `items-center` vertically centers items in a horizontal flex row
=== task
Align the header and center badge:
1. Give `.header` `flex`, `justify-between`, and `items-center`.
2. Give `.empty-box` `flex`, `justify-center`, `items-center`, and `h-48`.
=== hint
Combine `flex justify-between items-center` on `.header` and `flex justify-center items-center h-48` on `.empty-box`.
=== starter
<header class="header p-4 bg-white border-b">
  <strong>CodeQuest</strong>
  <button>Sign in</button>
</header>
<div class="empty-box bg-slate-50">
  <p>No notifications</p>
</div>
=== solution
<header class="header flex justify-between items-center p-4 bg-white border-b">
  <strong>CodeQuest</strong>
  <button>Sign in</button>
</header>
<div class="empty-box flex justify-center items-center h-48 bg-slate-50">
  <p>No notifications</p>
</div>
=== tests
expr | Header spaces items between edges and centers vertically | twProp(".header", "display") === "flex" && twProp(".header", "justify-content") === "space-between" && twProp(".header", "align-items") === "center"
expr | Empty box centers content in h-48 container | twProp(".empty-box", "display") === "flex" && twProp(".empty-box", "justify-content") === "center" && twProp(".empty-box", "align-items") === "center" && twProp(".empty-box", "height") === "12rem"
