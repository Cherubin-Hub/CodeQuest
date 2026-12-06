---
title: Customizing With @theme & @apply
kind: theory_practice
xp: 15
---
=== theory
In **Tailwind CSS v4**, custom design tokens live right in CSS using `@theme`:
```css
@theme {
  --color-brand: #6366f1;
}
```
Once `--color-brand` is defined, Tailwind automatically generates utilities like `bg-brand`, `text-brand`, and `border-brand`! And when a component pattern repeats, `@apply` lets you compose utilities cleanly inside a class rule.
=== task
Define a custom brand token and button class inside `<style>`:
1. Inside `@theme { ... }`, declare `--color-brand: #6366f1;`.
2. Create `.btn-brand` using `@apply px-5 py-2.5 rounded-lg font-semibold bg-brand text-white;`.
3. Apply `bg-brand text-white` on `<span class="chip">` and `.btn-brand` on `<button>`.
=== hint
Put `<style>` above your HTML markup, using `@theme` for `--color-brand` and `@apply` inside `.btn-brand`.
=== starter
<style>
  /* Define @theme --color-brand and .btn-brand with @apply */
</style>

<div class="p-6 space-y-4">
  <span class="chip px-3 py-1 rounded-full text-xs">Brand Token</span>
  <button class="btn-brand">Launch App</button>
</div>
=== solution
<style>
  @theme {
    --color-brand: #6366f1;
  }
  .btn-brand {
    @apply px-5 py-2.5 rounded-lg font-semibold bg-brand text-white;
  }
</style>

<div class="p-6 space-y-4">
  <span class="chip bg-brand text-white px-3 py-1 rounded-full text-xs">Brand Token</span>
  <button class="btn-brand">Launch App</button>
</div>
=== tests
expr | Custom @theme defines --color-brand as #6366f1 | color(cssVar("--color-brand")) === "#6366f1"
expr | Chip uses bg-brand utility | color(twProp(".chip", "background-color")) === "#6366f1"
expr | .btn-brand expands @apply utilities cleanly | color(css(".btn-brand", "background-color")) === "#6366f1" && css(".btn-brand", "border-radius") === "0.5rem" && css(".btn-brand", "font-weight") === "600"
