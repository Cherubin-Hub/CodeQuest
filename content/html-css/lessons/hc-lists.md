---
title: Lists
kind: theory_practice
---
=== theory
Lists keep related items together. HTML has two main kinds:

- `<ul>` is an **unordered** list, for items where order does not matter. The Preview shows bullet points.
- `<ol>` is an **ordered** list, for steps or rankings. The Preview numbers the items for you.

Each item goes in its own `<li>` (list item), and every `<li>` sits directly inside the list:

```html
<ul>
  <li>Tennis racket</li>
  <li>Spare grip</li>
</ul>

<ol>
  <li>Warm up</li>
  <li>Practise serves</li>
  <li>Play a match</li>
</ol>
```

Ordered lists have handy attributes: `<ol start="5">` begins counting at 5, and `<ol reversed>` counts down, which is perfect for a top-ten countdown.
=== task
1. Under the `Pack these` heading, add a `ul` with three items: `Water bottle`, `Trail map` and `Rain jacket`.
2. Under the `Before you leave` heading, add an `ol` with three items: `Check the weather`, `Pack your bag` and `Tell a friend your route`.
=== hint
Each item is wrapped like `<li>Water bottle</li>`, and all three go between `<ul>` and `</ul>`.
=== starter
<h1>Day Hike Checklist</h1>
<h2>Pack these</h2>
<!-- Add an unordered list here -->

<h2>Before you leave</h2>
<!-- Add an ordered list here -->
=== solution
<h1>Day Hike Checklist</h1>
<h2>Pack these</h2>
<ul>
  <li>Water bottle</li>
  <li>Trail map</li>
  <li>Rain jacket</li>
</ul>

<h2>Before you leave</h2>
<ol>
  <li>Check the weather</li>
  <li>Pack your bag</li>
  <li>Tell a friend your route</li>
</ol>
=== tests
expr | The ul has the three packing items | $$("ul > li").map((e) => e.textContent.trim()).join("|") === "Water bottle|Trail map|Rain jacket"
expr | The ol has the three steps in order | $$("ol > li").map((e) => e.textContent.trim()).join("|") === "Check the weather|Pack your bag|Tell a friend your route"
expr | The ul comes right after the first heading | !!$("h2 + ul")
expr | The ol comes after the second heading | !!$("ul ~ h2 + ol")
