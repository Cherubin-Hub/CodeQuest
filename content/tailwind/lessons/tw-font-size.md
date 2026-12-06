---
title: Font Size & Line Height
kind: theory_practice
xp: 10
---
=== theory
Tailwind pairs `text-*` font sizes (`xs`, `sm`, `base`, `lg`, `xl`, `2xl`, `3xl`, `4xl` ...) with sensible default line heights, and lets you override line height anytime with `leading-*`:
- `text-4xl` (`2.25rem`) for hero titles
- `text-sm` (`0.875rem`) for captions and metadata
- `leading-relaxed` (`1.625`) for comfortable reading body copy
=== task
Style the article text hierarchy:
1. Make `<h1>` `text-4xl` and `leading-tight`.
2. Make `.lead` `text-lg`, `leading-relaxed`, and `text-slate-600`.
3. Make `.meta` `text-sm` and `text-slate-500`.
=== hint
Notice `leading-tight` applies after `text-4xl`, setting `line-height: 1.25`.
=== starter
<article>
  <p class="meta">Published Today · 4 min read</p>
  <h1>Designing With Utility Scales</h1>
  <p class="lead">Consistent type ramps keep interfaces calm and scannable across devices.</p>
</article>
=== solution
<article>
  <p class="meta text-sm text-slate-500">Published Today · 4 min read</p>
  <h1 class="text-4xl leading-tight">Designing With Utility Scales</h1>
  <p class="lead text-lg leading-relaxed text-slate-600">Consistent type ramps keep interfaces calm and scannable across devices.</p>
</article>
=== tests
expr | Meta uses text-sm and slate-500 | twProp(".meta", "font-size") === "0.875rem" && color(twProp(".meta", "color")) === "#64748b"
expr | Heading uses text-4xl and leading-tight | twProp("h1", "font-size") === "2.25rem" && twProp("h1", "line-height") === "1.25"
expr | Lead uses text-lg and leading-relaxed | twProp(".lead", "font-size") === "1.125rem" && twProp(".lead", "line-height") === "1.625"
