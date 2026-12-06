---
title: Border Radius
kind: theory_practice
xp: 10
---
=== theory
Soften corners cleanly with `rounded-*`:
- `rounded-md` (`0.375rem`), `rounded-lg` (`0.5rem`), `rounded-xl` (`0.75rem`), `rounded-2xl` (`1rem`)
- `rounded-full` (`9999px`) for circular avatars and pill badges
- Top-only or corner-specific: `rounded-t-xl`, `rounded-tl-lg`
=== task
Round the corners on each element:
1. `.card`: `rounded-xl`
2. `.banner`: top corners only with `rounded-t-xl`
3. `.pill`: `rounded-full`
=== hint
Use `rounded-t-xl` on `.banner` so its bottom edge sits flush against the card body.
=== starter
<article class="card border border-slate-200">
  <div class="banner bg-slate-900 text-white p-4">Featured</div>
  <div class="p-4">
    <span class="pill bg-emerald-100 text-emerald-700 px-3 py-1">Active</span>
  </div>
</article>
=== solution
<article class="card rounded-xl border border-slate-200">
  <div class="banner rounded-t-xl bg-slate-900 text-white p-4">Featured</div>
  <div class="p-4">
    <span class="pill rounded-full bg-emerald-100 text-emerald-700 px-3 py-1">Active</span>
  </div>
</article>
=== tests
expr | Card uses rounded-xl | twProp(".card", "border-radius") === "0.75rem"
expr | Banner rounds top corners only | twProp(".banner", "border-top-left-radius") === "0.75rem" && twProp(".banner", "border-top-right-radius") === "0.75rem" && !twProp(".banner", "border-radius")
expr | Pill uses rounded-full | twProp(".pill", "border-radius") === "9999px"
