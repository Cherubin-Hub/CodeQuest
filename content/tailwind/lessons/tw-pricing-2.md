---
title: Step 2: Responsive 3-Column Tier Grid
kind: theory_practice
xp: 15
---
=== theory
Below the header, our three pricing tiers (**Starter**, **Pro**, **Enterprise**) should stack on mobile and arrange neatly across 3 columns on desktop.
=== task
Style `.tiers` and all three `.tier` cards:
1. On `<div class="tiers">`: add `mt-10`, `grid`, `grid-cols-1`, `md:grid-cols-3`, and `gap-6`.
2. On every `.tier` article: add `flex`, `flex-col`, `p-6`, `bg-white`, `rounded-2xl`, `border`, and `border-slate-200`.
=== hint
Making each `.tier` `flex flex-col` prepares it for Step 4 so the CTA button can stick cleanly to the bottom.
=== starter
<section class="pricing-section max-w-5xl mx-auto px-4 py-12">
  <div class="tiers">
    <article class="tier">
      <h2 class="text-lg font-bold">Starter</h2>
      <p class="mt-2 text-3xl font-extrabold">$0</p>
    </article>
    <article class="tier">
      <h2 class="text-lg font-bold">Pro</h2>
      <p class="mt-2 text-3xl font-extrabold">$29</p>
    </article>
    <article class="tier">
      <h2 class="text-lg font-bold">Enterprise</h2>
      <p class="mt-2 text-3xl font-extrabold">$99</p>
    </article>
  </div>
</section>
=== solution
<section class="pricing-section max-w-5xl mx-auto px-4 py-12">
  <div class="tiers mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
    <article class="tier flex flex-col p-6 bg-white rounded-2xl border border-slate-200">
      <h2 class="text-lg font-bold">Starter</h2>
      <p class="mt-2 text-3xl font-extrabold">$0</p>
    </article>
    <article class="tier flex flex-col p-6 bg-white rounded-2xl border border-slate-200">
      <h2 class="text-lg font-bold">Pro</h2>
      <p class="mt-2 text-3xl font-extrabold">$29</p>
    </article>
    <article class="tier flex flex-col p-6 bg-white rounded-2xl border border-slate-200">
      <h2 class="text-lg font-bold">Enterprise</h2>
      <p class="mt-2 text-3xl font-extrabold">$99</p>
    </article>
  </div>
</section>
=== tests
expr | Tiers container uses responsive 1-col to md:3-col grid with gap-6 | twProp(".tiers", "display") === "grid" && twProp(".tiers", "grid-template-columns") === "repeat(1, minmax(0, 1fr))" && twProp(".tiers", "grid-template-columns", "md") === "repeat(3, minmax(0, 1fr))" && twProp(".tiers", "gap") === "1.5rem"
expr | All 3 tier cards are rounded-2xl flex columns with border | $$(".tier").length === 3 && $$(".tier").every((el) => twProp(el, "display") === "flex" && twProp(el, "flex-direction") === "column" && twProp(el, "border-radius") === "1rem")
