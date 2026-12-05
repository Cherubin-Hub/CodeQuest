---
title: Paragraphs and Breaks
kind: theory_practice
---
=== theory
Browsers ignore extra spaces and line breaks in your code. Pressing Enter inside a paragraph does **not** start a new line on the page. Instead, you choose the structure with tags:

- `<p>` starts a new paragraph, with a little space above and below it.
- `<br>` breaks the line *inside* one block of text. Use it where the line breaks are part of the content, such as an address or the lines of a poem.
- `<hr>` marks a change of topic. The Preview shows it as a thin horizontal line.

```html
<p>Fern and Stone Plant Shop<br>
3 Greenhouse Row<br>
Bristol</p>
<hr>
<p>Watering workshops every Sunday.</p>
```

`<br>` and `<hr>` are void elements, so they have no closing tag. Avoid stacking several `<br>` tags just to add space between paragraphs: that is a job for CSS, which you will learn soon.
=== task
1. In the first paragraph, add a `<br>` after `Spoke and Chain Bikes` and another after `42 Gear Street`, so the address shows on three lines.
2. Add an `<hr>` between the two paragraphs.
=== hint
The address paragraph should end up as `Spoke and Chain Bikes<br>42 Gear Street<br>Portsmouth`, followed by `<hr>` on its own line.
=== starter
<h2>Find us</h2>
<p>Spoke and Chain Bikes 42 Gear Street Portsmouth</p>
<!-- Add a horizontal rule between the paragraphs -->
<p>Free tyre checks every Saturday morning.</p>
=== solution
<h2>Find us</h2>
<p>Spoke and Chain Bikes<br>42 Gear Street<br>Portsmouth</p>
<hr>
<p>Free tyre checks every Saturday morning.</p>
=== tests
expr | The address paragraph has two line breaks | count("p:first-of-type br") === 2
code | The breaks come after the shop name and the street | /Bikes\s*<br\s*\/?>\s*42 Gear Street\s*<br\s*\/?>\s*Portsmouth/i
expr | An hr sits between the two paragraphs | !!$("p + hr + p")
expr | There are still two paragraphs | count("p") === 2
