---
title: Challenge: Dashboard Stats & Activity Board
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine responsive grid tracks, column spanning, hover elevation, and `divide-y` lists to assemble a **Dashboard Stats & Activity Board**.
=== task
Style `<section class="dashboard">` and its widgets:
1. `<section class="dashboard">`: `max-w-5xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6`.
2. All 3 `.kpi` cards: `p-5 bg-white rounded-2xl border border-slate-200 shadow-sm transition hover:-translate-y-1 hover:shadow-md`.
3. `<article class="feed">`: `md:col-span-3 p-6 bg-white rounded-2xl border border-slate-200`.
4. `<ul class="feed-list">`: `mt-4 divide-y divide-slate-100`.
=== hint
Using `md:col-span-3` on `.feed` spans across all three grid columns on tablet/desktop while keeping clean single-column stacking on mobile!
=== starter
<section class="dashboard">
  <div class="kpi">
    <p class="text-sm text-slate-500">Active Learners</p>
    <p class="text-2xl font-bold text-slate-900">4,820</p>
  </div>
  <div class="kpi">
    <p class="text-sm text-slate-500">Completed Today</p>
    <p class="text-2xl font-bold text-slate-900">1,290</p>
  </div>
  <div class="kpi">
    <p class="text-sm text-slate-500">Avg Streak</p>
    <p class="text-2xl font-bold text-slate-900">11 days</p>
  </div>
  <article class="feed">
    <h2 class="font-bold text-slate-900">Recent Activity</h2>
    <ul class="feed-list">
      <li class="py-3">Shipped Tailwind CSS path</li>
      <li class="py-3">Completed Capstone Showcase</li>
    </ul>
  </article>
</section>
=== solution
<section class="dashboard max-w-5xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
  <div class="kpi p-5 bg-white rounded-2xl border border-slate-200 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
    <p class="text-sm text-slate-500">Active Learners</p>
    <p class="text-2xl font-bold text-slate-900">4,820</p>
  </div>
  <div class="kpi p-5 bg-white rounded-2xl border border-slate-200 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
    <p class="text-sm text-slate-500">Completed Today</p>
    <p class="text-2xl font-bold text-slate-900">1,290</p>
  </div>
  <div class="kpi p-5 bg-white rounded-2xl border border-slate-200 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
    <p class="text-sm text-slate-500">Avg Streak</p>
    <p class="text-2xl font-bold text-slate-900">11 days</p>
  </div>
  <article class="feed md:col-span-3 p-6 bg-white rounded-2xl border border-slate-200">
    <h2 class="font-bold text-slate-900">Recent Activity</h2>
    <ul class="feed-list mt-4 divide-y divide-slate-100">
      <li class="py-3">Shipped Tailwind CSS path</li>
      <li class="py-3">Completed Capstone Showcase</li>
    </ul>
  </article>
</section>
=== tests
expr | Dashboard switches cleanly from 1 column to md:3 columns | twProp(".dashboard", "display") === "grid" && twProp(".dashboard", "grid-template-columns") === "repeat(1, minmax(0, 1fr))" && twProp(".dashboard", "grid-template-columns", "md") === "repeat(3, minmax(0, 1fr))"
expr | All 3 KPI cards elevate smoothly on hover | $$(".kpi").length === 3 && $$(".kpi").every((el) => twProp(el, "border-radius") === "1rem" && twProp(el, "transform", "hover") === "translatey(-0.25rem)")
expr | Feed spans 3 columns at md and uses divide-y dividers | twProp(".feed", "grid-column", "md") === "span 3 / span 3" && twProp(".feed-list", "border-top-width") === "1px"
