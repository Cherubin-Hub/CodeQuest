---
title: Wrapping and Gaps
kind: theory_practice
---
=== theory
By default, flex items all squeeze onto **one line**, even if they get uncomfortably narrow. `flex-wrap: wrap` lets them flow onto a new line when they run out of room, like words in a paragraph.

To space items apart, use `gap` on the container instead of margins on every item:

```css
.postcards {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
```

`gap` only adds space *between* items, never around the outside edge, so there is no extra margin to clean up. Two values set the row gap and the column gap separately: `gap: 24px 8px`.

Make the Preview narrower or wider and watch the postcards rearrange themselves into new rows.
=== task
1. Write a `.postcards` rule with `display: flex`, `flex-wrap: wrap` and `gap: 16px`.
2. Write a `.chips` rule with `display: flex` and `gap: 8px`.

Don't add margins to the items.
=== hint
All of these go on the containers (`.postcards`, `.chips`), not on the `div` or `span` items.
=== starter
<style>
  .postcards div {
    width: 140px;
    padding: 24px 12px;
    background-color: #fef3c7;
    border-radius: 8px;
  }

  .chips span {
    padding: 4px 10px;
    background-color: #e0f2fe;
    border-radius: 999px;
  }

  /* Write your .postcards and .chips rules here */
</style>

<h2>Postcards from the Trip</h2>
<div class="postcards">
  <div>Kyoto</div>
  <div>Reykjavik</div>
  <div>Cape Town</div>
  <div>Valparaíso</div>
  <div>Hanoi</div>
  <div>Tallinn</div>
</div>

<h3>Packed</h3>
<div class="chips">
  <span>Passport</span>
  <span>Camera</span>
  <span>Rain jacket</span>
</div>
=== solution
<style>
  .postcards div {
    width: 140px;
    padding: 24px 12px;
    background-color: #fef3c7;
    border-radius: 8px;
  }

  .chips span {
    padding: 4px 10px;
    background-color: #e0f2fe;
    border-radius: 999px;
  }

  .postcards {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
  }

  .chips {
    display: flex;
    gap: 8px;
  }
</style>

<h2>Postcards from the Trip</h2>
<div class="postcards">
  <div>Kyoto</div>
  <div>Reykjavik</div>
  <div>Cape Town</div>
  <div>Valparaíso</div>
  <div>Hanoi</div>
  <div>Tallinn</div>
</div>

<h3>Packed</h3>
<div class="chips">
  <span>Passport</span>
  <span>Camera</span>
  <span>Rain jacket</span>
</div>
=== tests
expr | .postcards is a flex container | css(".postcards", "display") === "flex"
expr | .postcards wraps onto new lines | css(".postcards", "flex-wrap") === "wrap"
expr | .postcards has gap: 16px | css(".postcards", "gap") === "16px"
expr | .chips is flex with gap: 8px | css(".chips", "display") === "flex" && css(".chips", "gap") === "8px"
expr | No margins were added to the items | css(".postcards div", "margin") === undefined && css(".chips span", "margin") === undefined
