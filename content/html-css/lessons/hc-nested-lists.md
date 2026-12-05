---
title: Nested Lists
kind: theory_practice
---
=== theory
A list item can hold another whole list. This is called a **nested list**, and it is great for groups with sub-items, like a menu with sections.

The inner list goes **inside** the `<li>`, after its text and before its closing `</li>`:

```html
<ul>
  <li>Hot drinks
    <ul>
      <li>Flat white</li>
      <li>Chai latte</li>
    </ul>
  </li>
  <li>Cold drinks</li>
</ul>
```

A common mistake is to close the `</li>` first and put the inner list between two items. Keep it inside, so the sub-items clearly belong to `Hot drinks`.

In the Preview, nested items are indented and often get a different bullet style. You can nest `<ol>` and `<ul>` in any mix.
=== task
Add a nested `ul` inside each stage of the festival lineup:

1. Inside the `Main Stage` item, add a `ul` with `The Velvet Comets` and `Neon Harbor`.
2. Inside the `Acoustic Tent` item, add a `ul` with `Willow and Pine`.

The outer list should still have exactly two items.
=== hint
Put the new `<ul>` right after the text `Main Stage`, before that item's `</li>`.
=== starter
<h1>Summer Sound Festival</h1>
<ul>
  <li>Main Stage
    <!-- Add a nested list of bands here -->
  </li>
  <li>Acoustic Tent
    <!-- And here -->
  </li>
</ul>
=== solution
<h1>Summer Sound Festival</h1>
<ul>
  <li>Main Stage
    <ul>
      <li>The Velvet Comets</li>
      <li>Neon Harbor</li>
    </ul>
  </li>
  <li>Acoustic Tent
    <ul>
      <li>Willow and Pine</li>
    </ul>
  </li>
</ul>
=== tests
expr | The outer list still has two items | count("body > ul > li") === 2
expr | Each stage has a nested ul inside its li | count("body > ul > li > ul") === 2
expr | Main Stage lists The Velvet Comets and Neon Harbor | $$("body > ul > li:nth-child(1) > ul > li").map((e) => e.textContent.trim()).join("|") === "The Velvet Comets|Neon Harbor"
expr | Acoustic Tent lists Willow and Pine | $$("body > ul > li:nth-child(2) > ul > li").map((e) => e.textContent.trim()).join("|") === "Willow and Pine"
