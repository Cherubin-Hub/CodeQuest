---
title: Transforms
kind: theory_practice
---
=== theory
The `transform` property moves, resizes or turns an element **without** pushing its neighbours around. Three functions cover most needs:

| Function | Effect |
|---|---|
| `translateX(20px)` / `translateY(-4px)` | slide right / up |
| `scale(1.1)` | grow to 110% (below 1 shrinks) |
| `rotate(10deg)` | turn clockwise (negative turns the other way) |

```css
.sticker {
  transform: rotate(-6deg);
}

.photo:hover {
  transform: scale(1.08);
}
```

You can combine several in one value, separated by spaces: `transform: translateY(-4px) scale(1.05);`.

Transforms pair nicely with transitions: add `transition: transform 0.2s ease;` to the normal rule and the hover effect glides instead of snapping. Hover over the planets and the button in the Preview once you're done.
=== task
1. Give `.ticket` a `transform` of `rotate(-5deg)`.
2. Add a `.planet:hover` rule with `transform: scale(1.1);`.
3. Add a `.launch:hover` rule with `transform: translateY(-4px);`.
=== hint
Each one is a `transform` declaration: `rotate(...)`, `scale(...)` and `translateY(...)`.
=== starter
<style>
  .ticket {
    display: inline-block;
    background-color: #facc15;
    padding: 8px 16px;
    /* Step 1: tilt the ticket */
  }

  .planet {
    transition: transform 0.2s ease;
  }

  .launch {
    display: inline-block;
    background-color: #1e3a8a;
    color: white;
    padding: 10px 20px;
    transition: transform 0.2s ease;
  }

  /* Step 2: .planet:hover */

  /* Step 3: .launch:hover */
</style>

<h1>Starlight Space Museum</h1>
<p class="ticket">Free entry on Fridays</p>
<p>
  <img class="planet" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><circle cx='40' cy='40' r='36' fill='%23f97316'/></svg>" alt="Orange planet" width="80" height="80">
  <img class="planet" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><circle cx='40' cy='40' r='36' fill='%233b82f6'/></svg>" alt="Blue planet" width="80" height="80">
</p>
<a class="launch" href="https://example.com/tickets">Book a visit</a>
=== solution
<style>
  .ticket {
    display: inline-block;
    background-color: #facc15;
    padding: 8px 16px;
    transform: rotate(-5deg);
  }

  .planet {
    transition: transform 0.2s ease;
  }

  .launch {
    display: inline-block;
    background-color: #1e3a8a;
    color: white;
    padding: 10px 20px;
    transition: transform 0.2s ease;
  }

  .planet:hover {
    transform: scale(1.1);
  }

  .launch:hover {
    transform: translateY(-4px);
  }
</style>

<h1>Starlight Space Museum</h1>
<p class="ticket">Free entry on Fridays</p>
<p>
  <img class="planet" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><circle cx='40' cy='40' r='36' fill='%23f97316'/></svg>" alt="Orange planet" width="80" height="80">
  <img class="planet" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><circle cx='40' cy='40' r='36' fill='%233b82f6'/></svg>" alt="Blue planet" width="80" height="80">
</p>
<a class="launch" href="https://example.com/tickets">Book a visit</a>
=== tests
expr | .ticket is rotated -5deg | css(".ticket", "transform") === "rotate(-5deg)"
expr | .planet:hover scales to 1.1 | css(".planet:hover", "transform") === "scale(1.1)"
expr | .launch:hover moves up 4px | css(".launch:hover", "transform") === "translatey(-4px)"
