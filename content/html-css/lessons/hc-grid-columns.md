---
title: Grid Columns
kind: theory_practice
---
=== theory
Flexbox handles one direction at a time. **CSS Grid** handles rows *and* columns together, which is perfect for tables of cards, galleries and whole page layouts.

Turn a parent into a grid with `display: grid`, then describe its columns with `grid-template-columns`. Each value is one column's width:

```css
.timetable {
  display: grid;
  grid-template-columns: 100px 300px;
}
```

That makes two columns, 100px and 300px wide. The children fill the cells **left to right**, starting a new row when the current one is full, so you never write rows by hand. In the Preview, the café menu below should snap into three tidy columns: dish, description and price.
=== task
Write a `.menu` rule with:

- `display: grid`
- `grid-template-columns: 140px 240px 80px`
=== hint
Separate the three widths with spaces, not commas.
=== starter
<style>
  .menu span {
    padding: 6px;
    border-bottom: 1px solid #e5e7eb;
  }

  /* Write your .menu rule here */
</style>

<h2>Little Fox Café</h2>
<div class="menu">
  <span>Flat white</span>
  <span>Double shot, silky milk</span>
  <span>$4</span>
  <span>Cinnamon bun</span>
  <span>Baked this morning</span>
  <span>$3</span>
  <span>Berry smoothie</span>
  <span>Banana, berries, oat milk</span>
  <span>$5</span>
</div>
=== solution
<style>
  .menu span {
    padding: 6px;
    border-bottom: 1px solid #e5e7eb;
  }

  .menu {
    display: grid;
    grid-template-columns: 140px 240px 80px;
  }
</style>

<h2>Little Fox Café</h2>
<div class="menu">
  <span>Flat white</span>
  <span>Double shot, silky milk</span>
  <span>$4</span>
  <span>Cinnamon bun</span>
  <span>Baked this morning</span>
  <span>$3</span>
  <span>Berry smoothie</span>
  <span>Banana, berries, oat milk</span>
  <span>$5</span>
</div>
=== tests
expr | .menu is a grid container | css(".menu", "display") === "grid"
expr | .menu has columns 140px 240px 80px | css(".menu", "grid-template-columns") === "140px 240px 80px"
expr | The menu still has nine cells | count(".menu > span") === 9
