---
title: Padding & Margin
kind: theory_practice
xp: 10
---
=== theory
Tailwind's spacing scale uses steps of `0.25rem` (`4px`):
- `p-6` → `1.5rem` (`24px`) on all sides
- `px-4` / `py-2` → horizontal / vertical axes
- `pt-`, `pr-`, `pb-`, `pl-` → individual sides
- `mx-auto` → horizontal centering when a width or `max-w-*` is set
=== task
Style the `.panel` and `.btn`:
1. On `.panel`, add `p-6` padding and bottom margin `mb-4`.
2. On `.btn`, add horizontal padding `px-4`, vertical padding `py-2`, top margin `mt-3`, and `bg-sky-600 text-white`.
=== hint
Remember `p-6` = `1.5rem`, `mb-4` = `1rem`, `px-4` = `1rem`, `py-2` = `0.5rem`, `mt-3` = `0.75rem`.
=== starter
<section class="panel">
  <p>Configure notification preferences.</p>
  <button class="btn">Save Changes</button>
</section>
=== solution
<section class="panel p-6 mb-4">
  <p>Configure notification preferences.</p>
  <button class="btn px-4 py-2 mt-3 bg-sky-600 text-white">Save Changes</button>
</section>
=== tests
expr | Panel has p-6 and mb-4 | twProp(".panel", "padding") === "1.5rem" && twProp(".panel", "margin-bottom") === "1rem"
expr | Button has px-4 py-2 mt-3 and sky-600 fill | twProp(".btn", "padding-left") === "1rem" && twProp(".btn", "padding-top") === "0.5rem" && twProp(".btn", "margin-top") === "0.75rem" && color(twProp(".btn", "background-color")) === "#0284c7"
