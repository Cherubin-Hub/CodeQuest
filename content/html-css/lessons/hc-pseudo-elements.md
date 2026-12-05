---
title: Pseudo-elements
kind: theory_practice
---
=== theory
A **pseudo-element** (two colons) styles a *part* of an element, or adds a little extra piece that isn't in the HTML.

- `::before` and `::after` insert content at the start or end of an element. They need a `content` property, even if it's empty (`content: ""`).
- `::first-letter` styles just the first letter of a block of text, like a storybook.

```css
.price::before {
  content: "From ";
}

.story::first-letter {
  font-size: 2rem;
}
```

With `<p class="price">€12</p>`, the Preview shows **From €12**, but the HTML still only says `€12`. Use this for decoration and small labels; anything important should be real text in the HTML.
=== task
Write three rules for the weather page:

1. `.tip::before` with `content: "Tip: "` and `font-weight: bold`.
2. `.temp::after` with `content: "°C"`.
3. `.intro::first-letter` with `font-size: 2rem` and `color: #0284c7`.

Don't change the HTML.
=== hint
Keep the space inside the quotes: `content: "Tip: ";`.
=== starter
<style>
  /* Add your pseudo-element rules here */
</style>

<h2>Harbor Town Weather</h2>
<p class="intro">Sunny spells this morning, with a cool breeze off the sea by lunchtime.</p>
<p>High today: <span class="temp">19</span></p>
<p class="tip">Pack a light jacket for the evening ferry.</p>
=== solution
<style>
  .tip::before {
    content: "Tip: ";
    font-weight: bold;
  }

  .temp::after {
    content: "°C";
  }

  .intro::first-letter {
    font-size: 2rem;
    color: #0284c7;
  }
</style>

<h2>Harbor Town Weather</h2>
<p class="intro">Sunny spells this morning, with a cool breeze off the sea by lunchtime.</p>
<p>High today: <span class="temp">19</span></p>
<p class="tip">Pack a light jacket for the evening ferry.</p>
=== tests
expr | .tip::before adds "Tip: " in bold | /^["']Tip: ["']$/.test(css(".tip::before", "content") || "") && (css(".tip::before", "font-weight") === "bold" || css(".tip::before", "font-weight") === "700")
expr | .temp::after adds "°C" | /^["']°C["']$/.test(css(".temp::after", "content") || "")
expr | .intro::first-letter is 2rem and #0284c7 | css(".intro::first-letter", "font-size") === "2rem" && color(css(".intro::first-letter", "color")) === "#0284c7"
expr | The HTML text is unchanged | text(".tip") === "Pack a light jacket for the evening ferry." && text(".temp") === "19"
