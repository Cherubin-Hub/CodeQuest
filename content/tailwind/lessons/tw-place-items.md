---
title: Aligning Grid Cells
kind: theory_practice
xp: 10
---
=== theory
CSS Grid has two concise placement utilities when centering cards, icons, or hero badges:
- `place-items-center` centers items horizontally AND vertically inside each grid cell
- `place-content-center` centers the entire grid track group inside its parent
=== task
Center both the page canvas and an icon tile:
1. On `.canvas`, add `grid`, `place-content-center`, and `min-h-screen`.
2. On `.badge-cell`, add `grid`, `place-items-center`, and `size-16`.
=== hint
Use `place-content-center` on `.canvas` and `place-items-center` on `.badge-cell`.
=== starter
<main class="canvas">
  <div class="badge-cell bg-indigo-600 text-white rounded-xl">★</div>
</main>
=== solution
<main class="canvas grid place-content-center min-h-screen">
  <div class="badge-cell grid place-items-center size-16 bg-indigo-600 text-white rounded-xl">★</div>
</main>
=== tests
expr | Canvas is full-height grid centered with place-content-center | twProp(".canvas", "display") === "grid" && twProp(".canvas", "place-content") === "center" && twProp(".canvas", "min-height") === "100vh"
expr | Badge cell centers content with place-items-center and size-16 | twProp(".badge-cell", "display") === "grid" && twProp(".badge-cell", "place-items") === "center" && twProp(".badge-cell", "width") === "4rem"
