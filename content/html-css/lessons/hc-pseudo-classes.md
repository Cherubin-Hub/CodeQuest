---
title: Pseudo-classes
kind: theory_practice
---
=== theory
A **pseudo-class** is a word after a colon that picks elements by their *state* or *position*. You met `:hover` in the profile card. Here are more:

| Pseudo-class | Picks |
|---|---|
| `a:hover` | a link while the mouse is over it |
| `input:focus` | the field you are typing in (or reached with Tab) |
| `li:first-child` | an `li` that is the first child of its parent |
| `li:last-child` | an `li` that is the last child |
| `li:nth-child(odd)` | the 1st, 3rd, 5th... items (`even` works too) |

```css
tr:nth-child(even) {
  background-color: #f8fafc;
}
```

Striped rows like this make long lists easier to read. In the Preview, hover over the button to check your `:hover` rule. Tip: always keep a visible `:focus` style so keyboard users can see where they are.
=== task
Style the book club page with three rules:

1. `li:nth-child(odd)` with `background-color: #ede9fe`.
2. `li:first-child` with `font-weight: bold`.
3. `.join:hover` with `color: #6d28d9`.
=== hint
No space before the colon: `li:first-child`, not `li :first-child`.
=== starter
<style>
  .join {
    color: #1f2937;
  }

  /* Add your pseudo-class rules here */
</style>

<h2>Paper Owls Book Club: This Season</h2>
<ul>
  <li>The Clockmaker's Garden (our pick of the month)</li>
  <li>Salt and Starlight</li>
  <li>A Map for Lost Kites</li>
  <li>The Quiet Volcano</li>
  <li>Letters from the Ninth Floor</li>
</ul>
<a class="join" href="https://example.com/join">Join the club</a>
=== solution
<style>
  .join {
    color: #1f2937;
  }

  li:nth-child(odd) {
    background-color: #ede9fe;
  }

  li:first-child {
    font-weight: bold;
  }

  .join:hover {
    color: #6d28d9;
  }
</style>

<h2>Paper Owls Book Club: This Season</h2>
<ul>
  <li>The Clockmaker's Garden (our pick of the month)</li>
  <li>Salt and Starlight</li>
  <li>A Map for Lost Kites</li>
  <li>The Quiet Volcano</li>
  <li>Letters from the Ninth Floor</li>
</ul>
<a class="join" href="https://example.com/join">Join the club</a>
=== tests
expr | Odd list items get a #ede9fe background | color(css("li:nth-child(odd)", "background-color")) === "#ede9fe"
expr | The first list item is bold | css("li:first-child", "font-weight") === "bold" || css("li:first-child", "font-weight") === "700"
expr | .join:hover changes the color to #6d28d9 | color(css(".join:hover", "color")) === "#6d28d9"
expr | The normal .join color is unchanged | color(css(".join", "color")) === "#1f2937"
