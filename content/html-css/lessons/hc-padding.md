---
title: Padding
kind: theory_practice
---
=== theory
**Padding** is the breathing room inside a box. It sits between the content and the border, and the background color fills it too, so padding makes colored boxes look roomy instead of cramped.

The `padding` shorthand takes one, two or four values:

| Value | Meaning |
|---|---|
| `padding: 10px` | all four sides |
| `padding: 10px 20px` | top and bottom, then left and right |
| `padding: 5px 10px 15px 20px` | top, right, bottom, left (clockwise) |

To set just one side, use the long-hand properties: `padding-top`, `padding-right`, `padding-bottom`, `padding-left`.

```css
.pill {
  padding: 6px 14px;
}

.quote {
  padding-left: 24px;
}
```

A trick for remembering the four-value order: start at the top and go clockwise, like the hands of a clock. In the Preview, the background grows around the text as you add padding.
=== task
Give the café menu some room:

1. A rule for `.menu-item` with `padding` `12px 24px` (two values).
2. A rule for `.special` with `padding` `8px 16px 8px 32px` (four values).
3. A rule for `.notice` with `padding-left` `20px`.
=== hint
Write the values in the exact order given, separated by spaces: `padding: 12px 24px;`.
=== starter
<style>
  .menu-item,
  .special {
    background-color: #fef3c7;
  }

  /* Add your padding rules here */
</style>

<h2>Copper Kettle Café</h2>
<p class="menu-item">Flat white – $4</p>
<p class="menu-item">Chai latte – $4.50</p>
<p class="special">Chef's special: pumpkin soup – $7</p>
<p class="notice">We close early on Sundays.</p>
=== solution
<style>
  .menu-item,
  .special {
    background-color: #fef3c7;
  }

  .menu-item {
    padding: 12px 24px;
  }

  .special {
    padding: 8px 16px 8px 32px;
  }

  .notice {
    padding-left: 20px;
  }
</style>

<h2>Copper Kettle Café</h2>
<p class="menu-item">Flat white – $4</p>
<p class="menu-item">Chai latte – $4.50</p>
<p class="special">Chef's special: pumpkin soup – $7</p>
<p class="notice">We close early on Sundays.</p>
=== tests
expr | .menu-item padding is 12px 24px | css(".menu-item", "padding") === "12px 24px"
expr | .special padding is 8px 16px 8px 32px | css(".special", "padding") === "8px 16px 8px 32px"
expr | .notice padding-left is 20px | css(".notice", "padding-left") === "20px"
