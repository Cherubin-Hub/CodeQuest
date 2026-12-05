---
title: Div and Span
kind: theory_practice
---
=== theory
Sometimes you need to group things but no semantic element fits. That is what the two **generic** containers are for:

- `<div>` groups block content, such as a heading with its paragraph. Each div starts on a new line.
- `<span>` wraps a few words *inside* a line of text, without breaking the line.

On their own they mean nothing and look like nothing. Their power comes from the `class` attribute, a label you choose that describes what the thing is:

```html
<div class="sticker">
  <h3>Rare find</h3>
  <p>Signed copy, <span class="price">£12</span></p>
</div>
```

Soon you will use CSS to style everything with a certain class, for example making every `price` green. Several elements can share the same class.

Reach for semantic elements first (`header`, `nav`, `article` and friends) and use `div` and `span` only when nothing else fits.
=== task
1. Wrap each day's `h3` and `p` in a `div` with `class="day"` (two divs in total).
2. In each paragraph, wrap the temperature (`18°C` and `14°C`) in a `span` with `class="temp"`.
=== hint
Monday becomes `<div class="day"><h3>Monday</h3><p>Sunny, <span class="temp">18°C</span></p></div>`. Do the same for Tuesday.
=== starter
<h2>Weather This Week</h2>
<!-- Group each day in a div and wrap each temperature in a span -->
<h3>Monday</h3>
<p>Sunny, <!-- wrap this: -->18°C</p>
<h3>Tuesday</h3>
<p>Light showers, <!-- wrap this: -->14°C</p>
=== solution
<h2>Weather This Week</h2>
<div class="day">
  <h3>Monday</h3>
  <p>Sunny, <span class="temp">18°C</span></p>
</div>
<div class="day">
  <h3>Tuesday</h3>
  <p>Light showers, <span class="temp">14°C</span></p>
</div>
=== tests
expr | There are two divs with class="day" | count("div.day") === 2
expr | Each day div holds an h3 and a p | count("div.day > h3 + p") === 2 && text("div.day:nth-of-type(2) > h3") === "Tuesday"
expr | Both temperatures are in spans with class="temp" | $$("p > span.temp").map((e) => e.textContent.trim()).join("|") === "18°C|14°C"
expr | The paragraphs keep their text | text("div.day p") === "Sunny, 18°C"
