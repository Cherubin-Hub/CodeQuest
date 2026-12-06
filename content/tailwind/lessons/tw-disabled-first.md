---
title: Disabled & List Variants
kind: theory_practice
xp: 10
---
=== theory
Tailwind targets form states and structural list positions cleanly without writing `:nth-child` CSS by hand:
- Form disabled: `disabled:opacity-50` and `disabled:cursor-not-allowed`
- List edges & striping: `first:pt-0`, `last:border-0`, `even:bg-slate-50`
=== task
Apply structural and disabled variants:
1. On `<button class="submit-btn">`, add `disabled:opacity-50` and `disabled:cursor-not-allowed`.
2. On `<li class="row">` items inside the list, add `even:bg-slate-50` and `last:border-0`.
=== hint
Notice every `<li class="row">` gets the same `even:bg-slate-50 last:border-0` utilities — CSS handles the indexing automatically.
=== starter
<button class="submit-btn bg-sky-600 text-white px-4 py-2 rounded-lg" disabled>Saving...</button>
<ul class="mt-4 border rounded-lg">
  <li class="row p-3 border-b">Row 1</li>
  <li class="row p-3 border-b">Row 2</li>
  <li class="row p-3 border-b">Row 3</li>
</ul>
=== solution
<button class="submit-btn bg-sky-600 text-white px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed" disabled>Saving...</button>
<ul class="mt-4 border rounded-lg">
  <li class="row p-3 border-b even:bg-slate-50 last:border-0">Row 1</li>
  <li class="row p-3 border-b even:bg-slate-50 last:border-0">Row 2</li>
  <li class="row p-3 border-b even:bg-slate-50 last:border-0">Row 3</li>
</ul>
=== tests
expr | Button disables with opacity-50 and cursor-not-allowed | twProp(".submit-btn", "opacity", "disabled") === "0.5" && twProp(".submit-btn", "cursor", "disabled") === "not-allowed"
expr | Rows stripe even backgrounds and clear last border | $$(".row").every((el) => twProp(el, "border-width", "last") === "0px" && color(twProp(el, "background-color", "even")) === "#f8fafc")
