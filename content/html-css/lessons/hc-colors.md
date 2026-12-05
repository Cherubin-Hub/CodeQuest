---
title: Colors and Backgrounds
kind: theory_practice
---
=== theory
Two properties do most of the coloring work:

- `color` sets the **text** color.
- `background-color` fills the element's background.

CSS understands colors written several ways:

| Format | Example | Notes |
|---|---|---|
| Named | `tomato` | about 140 handy names |
| Hex | `#ff6347` | red, green, blue as two hex digits each |
| RGB | `rgb(255, 99, 71)` | red, green, blue from 0 to 255 |

All three examples above are the very same color. Hex is the most common in real projects, because design tools hand you hex codes.

```css
.badge {
  background-color: #2e1065;
  color: #fde68a;
}
```

**Contrast tip:** text must be easy to read against its background. Pair dark text with a light background or light text with a dark one. Pale yellow on white might look pretty, but many people won't be able to read it. In the Preview, squint at your page: if a word fades away, boost the contrast.
=== task
Color the weather card:

1. A rule for `body` that sets `background-color` to `#f0f8ff`.
2. A rule for `.forecast` that sets `background-color` to `#1e3a8a` and `color` to `white`.
3. A rule for `.temp` that sets `color` to `rgb(250, 204, 21)`.
=== hint
A rule can have more than one declaration: put `background-color: #1e3a8a;` and `color: white;` on separate lines inside `.forecast { }`.
=== starter
<style>
  /* Write your color rules here */
</style>

<div class="forecast">
  <h2>Harbor Town Weather</h2>
  <p class="temp">22°C and sunny</p>
  <p>Light breeze from the west.</p>
</div>
=== solution
<style>
  body {
    background-color: #f0f8ff;
  }

  .forecast {
    background-color: #1e3a8a;
    color: white;
  }

  .temp {
    color: rgb(250, 204, 21);
  }
</style>

<div class="forecast">
  <h2>Harbor Town Weather</h2>
  <p class="temp">22°C and sunny</p>
  <p>Light breeze from the west.</p>
</div>
=== tests
expr | body background is #f0f8ff | color(css("body", "background-color")) === "#f0f8ff"
expr | .forecast background is #1e3a8a | color(css(".forecast", "background-color")) === "#1e3a8a"
expr | .forecast text is white | color(css(".forecast", "color")) === "#ffffff"
expr | .temp is rgb(250, 204, 21) | color(css(".temp", "color")) === "#facc15"
