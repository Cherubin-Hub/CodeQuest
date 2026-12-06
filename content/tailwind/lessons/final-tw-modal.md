---
title: Challenge: Dark-Ready Checkout Dialog
kind: mastery
xp: 25
gems: 5
---
=== theory
Build an overlay-centered **Dark-Ready Checkout Dialog** using `relative`/`absolute` badges, form control utilities, `dark:` variants, and `disabled:` styling.
=== task
Style the modal card and form inside `.backdrop`:
1. `.backdrop`: `min-h-screen flex items-center justify-center bg-slate-950/60 p-4`.
2. `.modal`: `relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-700`.
3. `<button class="close-btn">`: `absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white`.
4. `<input class="card-input">`: `w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 focus:outline-none focus:border-sky-500`.
5. `<button class="pay-btn">`: `w-full py-2.5 rounded-lg bg-sky-600 text-white font-semibold hover:bg-sky-500 disabled:opacity-50`.
=== hint
Notice `bg-slate-950/60` creates a smooth 60% dark scrim behind the centered dialog!
=== starter
<div class="backdrop">
  <div class="modal">
    <button class="close-btn" aria-label="Close">×</button>
    <h2 class="text-xl font-bold text-slate-900 dark:text-white">Pro Membership</h2>
    <form class="mt-4 space-y-4">
      <input class="card-input" type="text" placeholder="Card number" />
      <button class="pay-btn" type="submit">Pay $29</button>
    </form>
  </div>
</div>
=== solution
<div class="backdrop min-h-screen flex items-center justify-center bg-slate-950/60 p-4">
  <div class="modal relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-700">
    <button class="close-btn absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white" aria-label="Close">×</button>
    <h2 class="text-xl font-bold text-slate-900 dark:text-white">Pro Membership</h2>
    <form class="mt-4 space-y-4">
      <input class="card-input w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 focus:outline-none focus:border-sky-500" type="text" placeholder="Card number" />
      <button class="pay-btn w-full py-2.5 rounded-lg bg-sky-600 text-white font-semibold hover:bg-sky-500 disabled:opacity-50" type="submit">Pay $29</button>
    </form>
  </div>
</div>
=== tests
expr | Backdrop centers modal over translucent slate-950 scrim | twProp(".backdrop", "min-height") === "100vh" && twProp(".backdrop", "justify-content") === "center" && twProp(".backdrop", "align-items") === "center" && alpha(twProp(".backdrop", "background-color")) === 0.6
expr | Modal is relative max-w-md rounded-2xl with dark mode background | twProp(".modal", "position") === "relative" && twProp(".modal", "max-width") === "28rem" && color(twProp(".modal", "background-color", "dark")) === "#0f172a"
expr | Close button pins top-4 right-4 and pay button handles hover & disabled | twProp(".close-btn", "position") === "absolute" && twProp(".close-btn", "top") === "1rem" && twProp(".close-btn", "right") === "1rem" && twProp(".pay-btn", "opacity", "disabled") === "0.5"
