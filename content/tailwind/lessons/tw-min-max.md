---
title: Min, Max & Centered Containers
kind: theory_practice
xp: 10
---
=== theory
Real pages rarely use rigid pixel widths. Instead, combine `w-full`, `max-w-*`, and `mx-auto` so containers fill small screens and stay readable on wide monitors:
- `min-h-screen` ensures the shell fills at least `100vh`
- `max-w-md` (`28rem`) or `max-w-4xl` (`56rem`) caps line length
- `mx-auto` centers horizontally
=== task
Center the page shell and card:
1. Give `.page` `min-h-screen` and background `bg-slate-50`.
2. Give `.wrapper` `w-full`, `max-w-3xl`, and `mx-auto`.
=== hint
`max-w-3xl` sets `max-width: 48rem` and `mx-auto` centers `.wrapper` inside `.page`.
=== starter
<div class="page">
  <main class="wrapper">
    <h1>Centered Layout</h1>
  </main>
</div>
=== solution
<div class="page bg-slate-50 min-h-screen">
  <main class="wrapper w-full max-w-3xl mx-auto">
    <h1>Centered Layout</h1>
  </main>
</div>
=== tests
expr | Page spans min-h-screen with slate-50 | twProp(".page", "min-height") === "100vh" && color(twProp(".page", "background-color")) === "#f8fafc"
expr | Wrapper is centered with max-w-3xl | twProp(".wrapper", "width") === "100%" && twProp(".wrapper", "max-width") === "48rem" && twProp(".wrapper", "margin-left") === "auto"
