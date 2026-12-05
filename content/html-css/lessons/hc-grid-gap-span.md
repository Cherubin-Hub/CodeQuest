---
title: Gaps and Spanning
kind: theory_practice
---
=== theory
Just like in flexbox, `gap` puts space between grid cells, both between rows and between columns.

Items can also cover **more than one column** with `grid-column`:

```css
.headliner {
  grid-column: span 2;    /* two columns wide */
}

.banner {
  grid-column: 1 / -1;    /* from the first line to the last */
}
```

Grid columns are separated by numbered **lines**: the left edge is line 1, and `-1` always means the very last line. So `1 / -1` stretches an item across the full width, however many columns there are.

In the Preview, the headliner should take up two cells of the festival lineup and the banner should run across the whole board.
=== task
1. Write a `.lineup` rule with `display: grid`, `grid-template-columns: repeat(4, 1fr)` and `gap: 12px`.
2. Write a `.headliner` rule with `grid-column: span 2`.
3. Write a `.banner` rule with `grid-column: 1 / -1`.
=== hint
`grid-column` goes on the items (`.headliner`, `.banner`), not on the grid container.
=== starter
<style>
  .lineup div {
    padding: 16px;
    background-color: #312e81;
    color: #ffffff;
    border-radius: 8px;
  }

  /* Write your .lineup, .headliner and .banner rules here */
</style>

<h2>Sunset Valley Music Festival</h2>
<div class="lineup">
  <div class="banner">Saturday, Main Stage</div>
  <div class="headliner">The Velvet Comets</div>
  <div>Paper Tigers</div>
  <div>Moss &amp; Moon</div>
  <div>DJ Pelican</div>
  <div>Brass Attic</div>
  <div>Lumen</div>
</div>
=== solution
<style>
  .lineup div {
    padding: 16px;
    background-color: #312e81;
    color: #ffffff;
    border-radius: 8px;
  }

  .lineup {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
  }

  .headliner {
    grid-column: span 2;
  }

  .banner {
    grid-column: 1 / -1;
  }
</style>

<h2>Sunset Valley Music Festival</h2>
<div class="lineup">
  <div class="banner">Saturday, Main Stage</div>
  <div class="headliner">The Velvet Comets</div>
  <div>Paper Tigers</div>
  <div>Moss &amp; Moon</div>
  <div>DJ Pelican</div>
  <div>Brass Attic</div>
  <div>Lumen</div>
</div>
=== tests
expr | .lineup is a grid with four equal columns | css(".lineup", "display") === "grid" && (css(".lineup", "grid-template-columns") === "repeat(4, 1fr)" || css(".lineup", "grid-template-columns") === "1fr 1fr 1fr 1fr")
expr | .lineup has gap: 12px | css(".lineup", "gap") === "12px"
expr | .headliner spans two columns | css(".headliner", "grid-column") === "span 2"
expr | .banner stretches from line 1 to -1 | (css(".banner", "grid-column") || "").replace(/\s/g, "") === "1/-1"
