---
title: Step 3: Highlighted Pro Card & Badge
kind: theory_practice
xp: 15
---
=== theory
Now make the middle **Pro** card pop visually with a thicker accent border, deeper shadow, and a **Most Popular** badge!
=== task
Update `<article class="tier pro">` and its `<span class="popular-badge">`:
1. On `.pro`: replace its subtle border with `border-2 border-sky-500`, add `shadow-xl`, and add `relative`.
2. On `.popular-badge`: style it with `bg-sky-500`, `text-white`, `text-xs`, `font-bold`, `px-3`, `py-1`, and `rounded-full`.
=== hint
Keep `relative` on `.pro` so positioned badges can sit cleanly on top of the card edge.
=== starter
<div class="tiers mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
  <article class="tier flex flex-col p-6 bg-white rounded-2xl border border-slate-200">
    <h2 class="text-lg font-bold">Starter</h2>
    <p class="mt-2 text-3xl font-extrabold">$0</p>
  </article>
  <article class="tier pro flex flex-col p-6 bg-white rounded-2xl border border-slate-200">
    <span class="popular-badge">Most Popular</span>
    <h2 class="text-lg font-bold">Pro</h2>
    <p class="mt-2 text-3xl font-extrabold">$29</p>
  </article>
  <article class="tier flex flex-col p-6 bg-white rounded-2xl border border-slate-200">
    <h2 class="text-lg font-bold">Enterprise</h2>
    <p class="mt-2 text-3xl font-extrabold">$99</p>
  </article>
</div>
=== solution
<div class="tiers mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
  <article class="tier flex flex-col p-6 bg-white rounded-2xl border border-slate-200">
    <h2 class="text-lg font-bold">Starter</h2>
    <p class="mt-2 text-3xl font-extrabold">$0</p>
  </article>
  <article class="tier pro relative flex flex-col p-6 bg-white rounded-2xl border-2 border-sky-500 shadow-xl">
    <span class="popular-badge bg-sky-500 text-white text-xs font-bold px-3 py-1 rounded-full">Most Popular</span>
    <h2 class="text-lg font-bold">Pro</h2>
    <p class="mt-2 text-3xl font-extrabold">$29</p>
  </article>
  <article class="tier flex flex-col p-6 bg-white rounded-2xl border border-slate-200">
    <h2 class="text-lg font-bold">Enterprise</h2>
    <p class="mt-2 text-3xl font-extrabold">$99</p>
  </article>
</div>
=== tests
expr | Pro tier stands out with 2px sky-500 border, shadow-xl, and relative | twProp(".pro", "border-width") === "2px" && color(twProp(".pro", "border-color")) === "#0ea5e9" && hasClass(".pro", "shadow-xl") && twProp(".pro", "position") === "relative"
expr | Popular badge is rounded-full sky-500 pill | twProp(".popular-badge", "border-radius") === "9999px" && color(twProp(".popular-badge", "background-color")) === "#0ea5e9" && twProp(".popular-badge", "font-weight") === "700"
