---
title: Recap: Interactive Action Card
kind: mastery
xp: 20
gems: 4
---
=== theory
Unite `group`, `group-hover:`, `hover:`, `focus:`, `transition`, `duration-200`, and transforms in a crisp **Interactive Action Card**.
=== task
Style `<a class="action-card">` and its children:
1. `.action-card`: `group block max-w-sm p-6 bg-white rounded-2xl border border-slate-200 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-sky-500 hover:shadow-md`.
2. `.arrow`: `transition duration-200 group-hover:translate-x-1`.
3. `<button class="learn-btn">`: `mt-4 px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-sky-600 focus:ring-2`.
=== hint
Put `group` on `.action-card` so `.arrow` inside slides right with `group-hover:translate-x-1` whenever the card is hovered!
=== starter
<a class="action-card" href="#">
  <div class="flex items-center justify-between">
    <h3 class="font-bold text-slate-900">Quickstart Templates</h3>
    <span class="arrow">→</span>
  </div>
  <p class="mt-2 text-sm text-slate-600">Launch a project in 30 seconds.</p>
  <button class="learn-btn">Explore</button>
</a>
=== solution
<a class="action-card group block max-w-sm p-6 bg-white rounded-2xl border border-slate-200 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-sky-500 hover:shadow-md" href="#">
  <div class="flex items-center justify-between">
    <h3 class="font-bold text-slate-900">Quickstart Templates</h3>
    <span class="arrow transition duration-200 group-hover:translate-x-1">→</span>
  </div>
  <p class="mt-2 text-sm text-slate-600">Launch a project in 30 seconds.</p>
  <button class="learn-btn mt-4 px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-sky-600 focus:ring-2">Explore</button>
</a>
=== tests
expr | Action card has group, transition, and hover lift/border | hasClass(".action-card", "group") && twProp(".action-card", "transition-duration") === "200ms" && twProp(".action-card", "transform", "hover") === "translatey(-0.25rem)" && color(twProp(".action-card", "border-color", "hover")) === "#0ea5e9"
expr | Arrow translates smoothly on group-hover | twProp(".arrow", "transform", "group-hover") === "translatex(0.25rem)"
expr | Button dark-fills and highlights sky-600 on hover with focus ring | color(twProp(".learn-btn", "background-color")) === "#0f172a" && color(twProp(".learn-btn", "background-color", "hover")) === "#0284c7" && hasClass(".learn-btn", "focus:ring-2")
