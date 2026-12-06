---
title: Step 4: Feature Checklist & Interactive CTA
kind: theory_practice
xp: 20
---
=== theory
Let's finish the **SaaS Pricing Section** by spacing out the feature checklist (`flex-1 space-y-2`) so every card's CTA button lines up neatly at the bottom with smooth hover feedback!
=== task
Complete the card checklists and buttons:
1. Give each `.features` list `mt-6`, `mb-8`, `space-y-2`, `flex-1`, and `text-sm text-slate-600`.
2. Give each `.cta-btn` `w-full`, `py-2.5`, `rounded-lg`, `font-semibold`, `transition`, and hover background change (`hover:bg-sky-600` on `.cta-primary`, `hover:bg-slate-800` on `.cta-dark`).
=== hint
Notice `flex-1` on `.features` pushes `<button class="cta-btn">` cleanly to the bottom of every `.tier` flex column!
=== starter
<div class="tiers mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
  <article class="tier flex flex-col p-6 bg-white rounded-2xl border border-slate-200">
    <h2 class="text-lg font-bold">Starter</h2>
    <p class="mt-2 text-3xl font-extrabold">$0</p>
    <ul class="features">
      <li>Up to 3 projects</li>
      <li>Community support</li>
    </ul>
    <button class="cta-btn cta-dark bg-slate-900 text-white">Choose Starter</button>
  </article>
  <article class="tier pro relative flex flex-col p-6 bg-white rounded-2xl border-2 border-sky-500 shadow-xl">
    <h2 class="text-lg font-bold">Pro</h2>
    <p class="mt-2 text-3xl font-extrabold">$29</p>
    <ul class="features">
      <li>Unlimited projects</li>
      <li>Shared design tokens</li>
    </ul>
    <button class="cta-btn cta-primary bg-sky-500 text-white">Choose Pro</button>
  </article>
</div>
=== solution
<div class="tiers mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
  <article class="tier flex flex-col p-6 bg-white rounded-2xl border border-slate-200">
    <h2 class="text-lg font-bold">Starter</h2>
    <p class="mt-2 text-3xl font-extrabold">$0</p>
    <ul class="features mt-6 mb-8 space-y-2 flex-1 text-sm text-slate-600">
      <li>Up to 3 projects</li>
      <li>Community support</li>
    </ul>
    <button class="cta-btn cta-dark w-full py-2.5 rounded-lg font-semibold transition bg-slate-900 text-white hover:bg-slate-800">Choose Starter</button>
  </article>
  <article class="tier pro relative flex flex-col p-6 bg-white rounded-2xl border-2 border-sky-500 shadow-xl">
    <h2 class="text-lg font-bold">Pro</h2>
    <p class="mt-2 text-3xl font-extrabold">$29</p>
    <ul class="features mt-6 mb-8 space-y-2 flex-1 text-sm text-slate-600">
      <li>Unlimited projects</li>
      <li>Shared design tokens</li>
    </ul>
    <button class="cta-btn cta-primary w-full py-2.5 rounded-lg font-semibold transition bg-sky-500 text-white hover:bg-sky-600">Choose Pro</button>
  </article>
</div>
=== tests
expr | Features lists expand with flex-1 and space-y-2 | $$(".features").length === 2 && $$(".features").every((el) => twProp(el, "flex") === "1 1 0%" && hasClass(el, "space-y-2"))
expr | CTA buttons span full width with transition and hover backgrounds | $$(".cta-btn").every((el) => twProp(el, "width") === "100%" && !!twProp(el, "transition-property")) && color(twProp(".cta-primary", "background-color", "hover")) === "#0284c7" && color(twProp(".cta-dark", "background-color", "hover")) === "#1e293b"
