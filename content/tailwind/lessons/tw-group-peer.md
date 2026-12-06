---
title: Group & Peer Variants
kind: theory_practice
xp: 10
---
=== theory
Style a child element when its **parent** is hovered, or a sibling when an **input** is checked:
- **Parent hover**: put `group` on the wrapper, then `group-hover:text-sky-600` on any descendant
- **Sibling state**: put `peer` on `<input type="checkbox">`, then `peer-checked:bg-sky-600` on the following sibling
=== task
Wire both state hooks:
1. Mark `<a class="card">` with `group`, and make `<h3 class="title">` turn `group-hover:text-sky-600`.
2. Mark `<input class="peer">` with `peer`, and make `<span class="toggle-text">` use `peer-checked:text-emerald-600` and `peer-checked:font-bold`.
=== hint
Remember `group` belongs on the parent `<a class="card group ...">` and `peer` belongs on the `<input>` right before its sibling!
=== starter
<a class="card block p-4 border rounded-xl" href="#">
  <h3 class="title font-semibold text-slate-900">Read Documentation</h3>
  <p class="text-sm text-slate-500">Explore utility reference</p>
</a>
<label class="mt-4 flex items-center gap-2">
  <input type="checkbox" class="sr-only" />
  <span class="toggle-text">Enable notifications</span>
</label>
=== solution
<a class="card group block p-4 border rounded-xl" href="#">
  <h3 class="title font-semibold text-slate-900 group-hover:text-sky-600">Read Documentation</h3>
  <p class="text-sm text-slate-500">Explore utility reference</p>
</a>
<label class="mt-4 flex items-center gap-2">
  <input type="checkbox" class="peer sr-only" />
  <span class="toggle-text peer-checked:text-emerald-600 peer-checked:font-bold">Enable notifications</span>
</label>
=== tests
expr | Card has group and title uses group-hover sky-600 | hasClass(".card", "group") && color(twProp(".title", "color", "group-hover")) === "#0284c7"
expr | Checkbox has peer and label uses peer-checked styles | hasClass("input", "peer") && color(twProp(".toggle-text", "color", "peer-checked")) === "#059669" && twProp(".toggle-text", "font-weight", "peer-checked") === "700"
