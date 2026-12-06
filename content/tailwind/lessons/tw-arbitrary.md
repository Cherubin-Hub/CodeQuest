---
title: Arbitrary Values & Important
kind: theory_practice
xp: 10
---
=== theory
Need a pixel-exact measurement or a one-off brand hex color outside Tailwind's default scale? Wrap any CSS value in square brackets `[...]`:
- `w-[340px]` → `width: 340px`
- `bg-[#1e293b]` → `background-color: #1e293b`
- `text-[15px]` → `font-size: 15px`

Prefix `!` (or suffix `!` in v4, e.g. `!mt-0`) to mark a declaration `!important`.
=== task
Style `.box` and its heading:
1. Give `.box` a fixed arbitrary width `w-[340px]` and custom background `bg-[#1e293b]`.
2. Give `<h2>` white text `text-white`, `text-[15px]`, and important zero top margin `!mt-0`.
=== hint
Square brackets accept exact units (`340px`, `15px`) and hex codes (`#1e293b`).
=== starter
<div class="box">
  <h2>Custom Widget</h2>
</div>
=== solution
<div class="box w-[340px] bg-[#1e293b]">
  <h2 class="text-white text-[15px] !mt-0">Custom Widget</h2>
</div>
=== tests
expr | Box sets arbitrary width and hex color | twProp(".box", "width") === "340px" && color(twProp(".box", "background-color")) === "#1e293b"
expr | Heading uses 15px size and !important mt-0 | twProp("h2", "font-size") === "15px" && hasClass("h2", "!mt-0") && twProp("h2", "margin-top") === "0px"
