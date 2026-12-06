---
title: Showing, Hiding & Flex Switching
kind: theory_practice
xp: 10
---
=== theory
Navigation bars and split layouts often change structure across viewports:
- Hide on mobile, reveal on desktop: `hidden md:flex`
- Stack vertically on mobile, sit side-by-side on desktop: `flex flex-col md:flex-row`
=== task
Update this header + split section:
1. Hide `.desktop-links` on phones and show it as flex on `md:`: `hidden md:flex items-center gap-6`.
2. Stack `.split` vertically on phones and switch to row on `md:`: `flex flex-col md:flex-row gap-4`.
=== hint
Keep `hidden` first and `md:flex` second on `.desktop-links` so `display: flex` overrides `display: none` at `768px+`.
=== starter
<header class="flex items-center justify-between p-4">
  <strong>Brand</strong>
  <nav class="desktop-links">
    <a href="#">Docs</a><a href="#">Pricing</a>
  </nav>
</header>
<section class="split">
  <div class="p-4 bg-slate-100">Sidebar</div>
  <div class="p-4 bg-white">Main Content</div>
</section>
=== solution
<header class="flex items-center justify-between p-4">
  <strong>Brand</strong>
  <nav class="desktop-links hidden md:flex items-center gap-6">
    <a href="#">Docs</a><a href="#">Pricing</a>
  </nav>
</header>
<section class="split flex flex-col md:flex-row gap-4">
  <div class="p-4 bg-slate-100">Sidebar</div>
  <div class="p-4 bg-white">Main Content</div>
</section>
=== tests
expr | Desktop links are hidden on mobile and flex at md | twProp(".desktop-links", "display") === "none" && twProp(".desktop-links", "display", "md") === "flex"
expr | Split container stacks column on mobile and switches to row at md | twProp(".split", "display") === "flex" && twProp(".split", "flex-direction") === "column" && twProp(".split", "flex-direction", "md") === "row"
