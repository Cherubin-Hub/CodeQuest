---
title: Styling Form Controls
kind: theory_practice
xp: 10
---
=== theory
Tailwind resets browser form chrome so you can build crisp inputs, labels, and submit buttons from consistent utilities:
- Labels: `block text-sm font-medium text-slate-700 mb-1`
- Inputs: `w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-sky-500 focus:ring-2`
=== task
Style this email field and label cleanly:
1. On `<label class="field-label">`: add `block`, `text-sm`, `font-medium`, `text-slate-700`, and `mb-1`.
2. On `<input class="field-input">`: add `w-full`, `rounded-lg`, `border`, `border-slate-300`, `px-3`, `py-2`, `focus:outline-none`, and `focus:border-sky-500`.
=== hint
Remember `w-full` expands the input to 100% of its parent container, and `focus:outline-none` replaces the browser default outline cleanly.
=== starter
<div class="max-w-sm">
  <label class="field-label" for="email">Work Email</label>
  <input id="email" class="field-input" type="email" placeholder="alex@company.com" />
</div>
=== solution
<div class="max-w-sm">
  <label class="field-label block text-sm font-medium text-slate-700 mb-1" for="email">Work Email</label>
  <input id="email" class="field-input w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:border-sky-500" type="email" placeholder="alex@company.com" />
</div>
=== tests
expr | Label is block, sm, font-medium, slate-700 | twProp(".field-label", "display") === "block" && twProp(".field-label", "font-size") === "0.875rem" && twProp(".field-label", "font-weight") === "500" && color(twProp(".field-label", "color")) === "#334155"
expr | Input is w-full rounded-lg with focus border sky-500 | twProp(".field-input", "width") === "100%" && twProp(".field-input", "border-radius") === "0.5rem" && color(twProp(".field-input", "border-color")) === "#cbd5e1" && color(twProp(".field-input", "border-color", "focus")) === "#0ea5e9"
