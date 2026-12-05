---
title: Everything Is a Box
kind: theory_practice
---
=== theory
To the browser, every element is a rectangle. This is the **box model**, and each box has four layers, from the inside out:

1. **Content:** the text or image itself.
2. **Padding:** space *inside* the box, between the content and the border.
3. **Border:** a line around the padding.
4. **Margin:** space *outside* the border that pushes other boxes away.

```css
.note {
  padding: 12px;
  border: 2px solid orange;
  margin: 20px;
}
```

Boxes also come in two main flavors, set by the `display` property:

- **Block** elements (`div`, `p`, `h1`, `ul`) start on a new line and stretch across the full width.
- **Inline** elements (`span`, `a`, `strong`) sit inside a line of text, only as wide as their content.

You can switch them: `display: block` makes a `span` start on its own line, and `display: inline-block` keeps an element in the line but lets it take padding like a box. In the Preview, look for the gap between the border and the text (padding) and the space outside it (margin).
=== task
Style the plant care card:

1. A rule for `.card` with `padding` `16px`, `border` `3px solid seagreen` and `margin` `24px`.
2. A rule for `.label` (it's a `span`) that sets `display` to `block`, so it gets its own line.
=== hint
Write the border exactly as `border: 3px solid seagreen;`. You'll learn more about borders soon.
=== starter
<style>
  /* Write your rules here */
</style>

<div class="card">
  <span class="label">Plant of the week</span>
  <h2>Snake Plant</h2>
  <p>Water every two to three weeks. Happy in low light.</p>
</div>
=== solution
<style>
  .card {
    padding: 16px;
    border: 3px solid seagreen;
    margin: 24px;
  }

  .label {
    display: block;
  }
</style>

<div class="card">
  <span class="label">Plant of the week</span>
  <h2>Snake Plant</h2>
  <p>Water every two to three weeks. Happy in low light.</p>
</div>
=== tests
expr | .card padding is 16px | css(".card", "padding") === "16px"
expr | .card border is 3px solid seagreen | css(".card", "border") === "3px solid seagreen"
expr | .card margin is 24px | css(".card", "margin") === "24px"
expr | .label is display: block | css(".label", "display") === "block"
