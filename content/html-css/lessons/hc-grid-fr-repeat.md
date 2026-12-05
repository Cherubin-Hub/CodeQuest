---
title: Fractions and repeat()
kind: theory_practice
---
=== theory
Fixed pixel columns don't adapt to the screen. Grid has a special unit for that: **`fr`**, short for *fraction of the free space*.

```css
.split {
  display: grid;
  grid-template-columns: 2fr 1fr;
}
```

Here the space is cut into 3 shares: the first column gets 2, the second gets 1. Make the Preview wider and both columns grow, always keeping that 2 to 1 ratio.

When several columns are the same, `repeat()` saves typing. `repeat(4, 1fr)` means `1fr 1fr 1fr 1fr`: four equal columns.

```css
.gallery {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}
```
=== task
1. Write a `.pets` rule with `display: grid` and `grid-template-columns: repeat(3, 1fr)`.
2. Write a `.split` rule with `display: grid` and `grid-template-columns: 2fr 1fr`.
=== hint
Inside `repeat()`, the count comes first, then a comma, then the size.
=== starter
<style>
  .pets div {
    padding: 16px;
    background-color: #fce7f3;
  }

  /* Write your .pets and .split rules here */
</style>

<h2>Waggle &amp; Purr Rescue: Ready for a Home</h2>
<div class="pets">
  <div>Biscuit, beagle, 3 years</div>
  <div>Nova, black cat, 1 year</div>
  <div>Pepper, rabbit, 2 years</div>
</div>

<div class="split">
  <p>Every pet is vaccinated, microchipped and very ready for cuddles.</p>
  <p><a href="https://example.com/visit">Book a visit</a></p>
</div>
=== solution
<style>
  .pets div {
    padding: 16px;
    background-color: #fce7f3;
  }

  .pets {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }

  .split {
    display: grid;
    grid-template-columns: 2fr 1fr;
  }
</style>

<h2>Waggle &amp; Purr Rescue: Ready for a Home</h2>
<div class="pets">
  <div>Biscuit, beagle, 3 years</div>
  <div>Nova, black cat, 1 year</div>
  <div>Pepper, rabbit, 2 years</div>
</div>

<div class="split">
  <p>Every pet is vaccinated, microchipped and very ready for cuddles.</p>
  <p><a href="https://example.com/visit">Book a visit</a></p>
</div>
=== tests
expr | .pets is a grid container | css(".pets", "display") === "grid"
expr | .pets has three equal columns with repeat(3, 1fr) | css(".pets", "grid-template-columns") === "repeat(3, 1fr)" || css(".pets", "grid-template-columns") === "1fr 1fr 1fr"
expr | .split is a grid container | css(".split", "display") === "grid"
expr | .split has columns 2fr 1fr | css(".split", "grid-template-columns") === "2fr 1fr"
