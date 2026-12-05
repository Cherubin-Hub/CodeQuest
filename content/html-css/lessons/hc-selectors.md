---
title: Type Selectors and Selector Lists
kind: theory_practice
---
=== theory
The selector decides *which* elements a rule touches. The simplest kind is a **type selector**: just the tag name. `li` styles every list item, `h2` every second-level heading, wherever they are on the page.

When several kinds of elements should look the same, you don't need to repeat yourself. Separate selectors with commas to make a **selector list**:

```css
h3, h4 {
  color: darkslateblue;
}

blockquote {
  color: sienna;
}
```

The first rule styles every `h3` *and* every `h4`. That's handy: if you later change your mind about the color, there is only one place to edit.

Two small details:

- The comma matters. `h3, h4` means "h3 and h4", while `h3 h4` (just a space) means something completely different that you'll meet later.
- Each rule can list as many selectors as you like: `h1, h2, h3 { ... }`.

In the Preview, check that every matching element changed, not just the first one.
=== task
Style the space museum page:

1. Write **one** rule with the selector list `h1, h2` that sets `color` to `midnightblue`.
2. Write a rule for `li` that sets `color` to `slategray`.
=== hint
Start the first rule with `h1, h2 {`, then add `color: midnightblue;` and close the brace.
=== starter
<style>
  /* Write your two rules here */
</style>

<h1>Orbit Hall Space Museum</h1>
<h2>Today's Exhibits</h2>
<ul>
  <li>Moon rock collection</li>
  <li>Retro rocket engines</li>
  <li>Life on a space station</li>
</ul>
<h2>Planetarium Shows</h2>
<p>Shows start every hour.</p>
=== solution
<style>
  h1, h2 {
    color: midnightblue;
  }

  li {
    color: slategray;
  }
</style>

<h1>Orbit Hall Space Museum</h1>
<h2>Today's Exhibits</h2>
<ul>
  <li>Moon rock collection</li>
  <li>Retro rocket engines</li>
  <li>Life on a space station</li>
</ul>
<h2>Planetarium Shows</h2>
<p>Shows start every hour.</p>
=== tests
expr | h1 is midnightblue | color(css("h1", "color")) === "#191970"
expr | h2 is midnightblue | color(css("h2", "color")) === "#191970"
code | h1 and h2 share one rule with a selector list | /h1\s*,\s*h2\s*\{|h2\s*,\s*h1\s*\{/
expr | li is slategray | color(css("li", "color")) === "#708090"
