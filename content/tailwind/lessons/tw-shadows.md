---
title: Box Shadows & Opacity
kind: theory_practice
xp: 10
---
=== theory
Depth and transparency are single utilities in Tailwind:
- Shadows: `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl`, `shadow-none`
- Opacity: `opacity-100` (`1`), `opacity-75` (`0.75`), `opacity-50` (`0.5`), `opacity-0` (`0`)
=== task
Style the modal surface and disabled note:
1. Give `.dialog` `shadow-xl`, `rounded-2xl`, `bg-white`, and `p-6`.
2. Give `.muted-note` `opacity-60`.
=== hint
Remember `opacity-60` sets `opacity: 0.6`.
=== starter
<div class="dialog">
  <h3>Confirm Deployment</h3>
  <p class="muted-note">Staging build #412 will be promoted.</p>
</div>
=== solution
<div class="dialog shadow-xl rounded-2xl bg-white p-6">
  <h3>Confirm Deployment</h3>
  <p class="muted-note opacity-60">Staging build #412 will be promoted.</p>
</div>
=== tests
expr | Dialog has shadow-xl, rounded-2xl, and p-6 | !!twProp(".dialog", "box-shadow") && hasClass(".dialog", "shadow-xl") && twProp(".dialog", "border-radius") === "1rem" && twProp(".dialog", "padding") === "1.5rem"
expr | Muted note has opacity 0.6 | twProp(".muted-note", "opacity") === "0.6"
