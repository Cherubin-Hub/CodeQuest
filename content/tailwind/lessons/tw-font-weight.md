---
title: Font Family, Weight & Tracking
kind: theory_practice
xp: 10
---
=== theory
Adjust font family, weight, and letter spacing (`tracking-*`) with dedicated utilities:
- Family: `font-sans`, `font-serif`, `font-mono`
- Weight: `font-normal` (`400`), `font-medium` (`500`), `font-semibold` (`600`), `font-bold` (`700`), `font-extrabold` (`800`)
- Letter spacing: `tracking-tight` (`-0.025em`) for large display titles, `tracking-wider` (`0.05em`) for labels
=== task
Style these elements:
1. Give `.eyebrow` `font-mono`, `font-semibold`, and `tracking-wider`.
2. Give `<h1>` `font-extrabold` and `tracking-tight`.
3. Give `<code>` `font-mono` and `font-medium`.
=== hint
Remember `font-extrabold` maps to weight `800`, `font-semibold` to `600`, and `font-medium` to `500`.
=== starter
<header>
  <span class="eyebrow">Release 4.0</span>
  <h1>Faster CSS Builds</h1>
  <code>npm run build</code>
</header>
=== solution
<header>
  <span class="eyebrow font-mono font-semibold tracking-wider">Release 4.0</span>
  <h1 class="font-extrabold tracking-tight">Faster CSS Builds</h1>
  <code class="font-mono font-medium">npm run build</code>
</header>
=== tests
expr | Eyebrow uses font-mono, font-semibold, tracking-wider | hasFont(twProp(".eyebrow", "font-family"), "ui-monospace") && twProp(".eyebrow", "font-weight") === "600" && twProp(".eyebrow", "letter-spacing") === "0.05em"
expr | Heading uses font-extrabold and tracking-tight | twProp("h1", "font-weight") === "800" && twProp("h1", "letter-spacing") === "-0.025em"
expr | Code tag uses font-mono and font-medium | hasFont(twProp("code", "font-family"), "ui-monospace") && twProp("code", "font-weight") === "500"
