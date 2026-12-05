---
title: Headings
kind: theory_practice
---
=== theory
HTML has six heading levels, from `<h1>` down to `<h6>`. Think of them as the outline of your page, like chapters and sub-chapters in a book:

```html
<h1>Lakeside Hiking Guide</h1>
<h2>Easy trails</h2>
<h3>Willow Loop</h3>
<h3>Heron Path</h3>
<h2>Hard trails</h2>
<h3>Summit Ridge</h3>
```

A few good habits:

- Use **one** `<h1>` per page for its main title.
- Go down one level at a time: an `<h3>` belongs under an `<h2>`, not straight under the `<h1>`.
- Pick a level for its **meaning**, never for its size. Search engines and screen readers use headings to understand and navigate the page. If you want a heading bigger or smaller, you will change that later with CSS.

In the Preview, each level is shown a little smaller than the one above it.
=== task
Fix the outline of the museum guide:

1. Keep `Riverside Science Museum` as the page's only `h1`.
2. Change `Floor 1` and `Floor 2` into `h2` headings.
3. Change `Dinosaur Hall` and `Space Gallery` into `h3` headings.

Leave the paragraphs as they are.
=== hint
Remember to change both the opening and the closing tag, for example `<h2>Floor 1</h2>`.
=== starter
<!-- Fix the heading levels so they form a clear outline -->
<h1>Riverside Science Museum</h1>
<h1>Floor 1</h1>
<h4>Dinosaur Hall</h4>
<p>Stand under a full-size skeleton of a long-necked giant.</p>
<h1>Floor 2</h1>
<h4>Space Gallery</h4>
<p>Peek inside a real capsule that splashed down in 1971.</p>
=== solution
<h1>Riverside Science Museum</h1>
<h2>Floor 1</h2>
<h3>Dinosaur Hall</h3>
<p>Stand under a full-size skeleton of a long-necked giant.</p>
<h2>Floor 2</h2>
<h3>Space Gallery</h3>
<p>Peek inside a real capsule that splashed down in 1971.</p>
=== tests
expr | There is exactly one h1: Riverside Science Museum | count("h1") === 1 && text("h1") === "Riverside Science Museum"
expr | Floor 1 and Floor 2 are h2 headings | $$("h2").map((e) => e.textContent.trim()).join("|") === "Floor 1|Floor 2"
expr | Dinosaur Hall and Space Gallery are h3 headings | $$("h3").map((e) => e.textContent.trim()).join("|") === "Dinosaur Hall|Space Gallery"
expr | No h4, h5 or h6 headings are left | count("h4, h5, h6") === 0
expr | Both paragraphs are still there | count("p") === 2
