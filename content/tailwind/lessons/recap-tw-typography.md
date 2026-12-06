---
title: Recap: Article Header
kind: mastery
xp: 20
gems: 4
---
=== theory
Put everything from **Typography** together to craft a readable editorial header.
=== task
Style `<header class="article-header">` cleanly:
1. Center the header with `text-center`, `max-w-2xl`, `mx-auto`, and `space-y-3`.
2. `.kicker`: `text-xs`, `font-semibold`, `uppercase`, `tracking-wider`, `text-sky-600`.
3. `h1`: `text-3xl`, `font-bold`, `tracking-tight`, `text-slate-900`.
4. `.subtitle`: `text-base`, `leading-relaxed`, `text-slate-600`.
=== hint
Remember `text-base` sets `font-size: 1rem` and `leading-relaxed` sets `line-height: 1.625`.
=== starter
<header class="article-header">
  <p class="kicker">Architecture</p>
  <h1>Why Design Tokens Matter</h1>
  <p class="subtitle">A practical guide to keeping colors, spacing, and typography aligned across teams.</p>
</header>
=== solution
<header class="article-header text-center max-w-2xl mx-auto space-y-3">
  <p class="kicker text-xs font-semibold uppercase tracking-wider text-sky-600">Architecture</p>
  <h1 class="text-3xl font-bold tracking-tight text-slate-900">Why Design Tokens Matter</h1>
  <p class="subtitle text-base leading-relaxed text-slate-600">A practical guide to keeping colors, spacing, and typography aligned across teams.</p>
</header>
=== tests
expr | Header is centered and spaced | twProp(".article-header", "text-align") === "center" && twProp(".article-header", "max-width") === "42rem" && hasClass(".article-header", "space-y-3")
expr | Kicker is uppercase, sky-600, tracked | twProp(".kicker", "font-size") === "0.75rem" && twProp(".kicker", "text-transform") === "uppercase" && color(twProp(".kicker", "color")) === "#0284c7"
expr | Title and subtitle match hierarchy | twProp("h1", "font-size") === "1.875rem" && twProp("h1", "font-weight") === "700" && twProp(".subtitle", "line-height") === "1.625"
