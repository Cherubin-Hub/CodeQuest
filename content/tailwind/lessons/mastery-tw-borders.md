---
title: Challenge: Notification Card
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine borders, rounded corners, elevation shadows, `divide-y`, and `ring-2` to style an inbox notification widget.
=== task
Style the widget using Tailwind utilities:
1. `.inbox`: `max-w-md`, `mx-auto`, `bg-white`, `border`, `border-slate-200`, `rounded-2xl`, `shadow-lg`, and `divide-y divide-slate-100`.
2. `.unread`: `bg-sky-50` and `ring-2 ring-sky-400`.
3. Each `.badge` pill inside: `rounded-full`, `bg-sky-600`, `text-white`, `text-xs`, `px-2.5`, `py-0.5`.
=== hint
Notice `py-0.5` is valid in Tailwind (`0.125rem` = `2px`) and `px-2.5` is `0.625rem` (`10px`)!
=== starter
<section class="inbox">
  <div class="item p-4">
    <span class="badge">Deploy</span>
    <p class="mt-2">Production build finished.</p>
  </div>
  <div class="unread p-4">
    <span class="badge">Review</span>
    <p class="mt-2">2 comments waiting on PR #88.</p>
  </div>
</section>
=== solution
<section class="inbox max-w-md mx-auto bg-white border border-slate-200 rounded-2xl shadow-lg divide-y divide-slate-100">
  <div class="item p-4">
    <span class="badge rounded-full bg-sky-600 text-white text-xs px-2.5 py-0.5">Deploy</span>
    <p class="mt-2">Production build finished.</p>
  </div>
  <div class="unread bg-sky-50 ring-2 ring-sky-400 p-4">
    <span class="badge rounded-full bg-sky-600 text-white text-xs px-2.5 py-0.5">Review</span>
    <p class="mt-2">2 comments waiting on PR #88.</p>
  </div>
</section>
=== tests
expr | Inbox card has rounded-2xl, shadow-lg, border, and divide-y | twProp(".inbox", "border-radius") === "1rem" && hasClass(".inbox", "shadow-lg") && twProp(".inbox", "border-top-width") === "1px"
expr | Unread row has sky-50 fill and sky-400 ring | color(twProp(".unread", "background-color")) === "#f0f9ff" && hasClass(".unread", "ring-2") && color(twProp(".unread", "--tw-ring-color")) === "#38bdf8"
expr | Badges are rounded-full sky-600 pills | twProp(".badge", "border-radius") === "9999px" && color(twProp(".badge", "background-color")) === "#0284c7" && twProp(".badge", "padding-left") === "0.625rem"
