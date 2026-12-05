---
title: Relative Units
kind: theory_practice
---
=== theory
So far most sizes have been in `px`, which never change. Screens do change: a phone is narrow, a laptop is wide. **Relative units** grow and shrink with something else:

| Unit | Relative to |
|---|---|
| `%` | the parent element's size |
| `rem` | the root font size (usually 16px) |
| `em` | the element's own font size |
| `vw` / `vh` | 1% of the browser window's width / height |

```css
.banner {
  height: 40vh;      /* 40% of the window height */
}

.story {
  width: 90%;        /* never wider than its parent */
  max-width: 40rem;  /* but stops growing at about 640px */
}
```

Long lines of text are tiring to read. A `max-width` in `rem` keeps paragraphs at a comfortable length, while `width: 90%` lets them shrink on small screens. Drag the Preview narrower and wider to watch the box adapt.
=== task
Style the weather page with relative units:

1. Give `.hero` a `height` of `50vh`.
2. Give `.forecast` a `width` of `90%` and a `max-width` of `40rem`.
3. Give `.forecast p` a `font-size` of `1.125rem`.
=== hint
Write three rules: `.hero { ... }`, `.forecast { ... }` and `.forecast p { ... }`.
=== starter
<style>
  .hero {
    background-color: #bae6fd;
    /* Step 1: height in vh */
  }

  /* Step 2: .forecast width and max-width */

  /* Step 3: .forecast p font size in rem */
</style>

<section class="hero">
  <h1>Breezy Hill Weather</h1>
</section>
<section class="forecast">
  <p>Tomorrow starts foggy, clears by ten, and ends with a gentle westerly breeze. Perfect for drying laundry or flying a kite on the hill.</p>
</section>
=== solution
<style>
  .hero {
    background-color: #bae6fd;
    height: 50vh;
  }

  .forecast {
    width: 90%;
    max-width: 40rem;
  }

  .forecast p {
    font-size: 1.125rem;
  }
</style>

<section class="hero">
  <h1>Breezy Hill Weather</h1>
</section>
<section class="forecast">
  <p>Tomorrow starts foggy, clears by ten, and ends with a gentle westerly breeze. Perfect for drying laundry or flying a kite on the hill.</p>
</section>
=== tests
expr | .hero is 50vh tall | css(".hero", "height") === "50vh"
expr | .forecast has width 90% | css(".forecast", "width") === "90%"
expr | .forecast has max-width 40rem | css(".forecast", "max-width") === "40rem"
expr | .forecast p uses font-size 1.125rem | css(".forecast p", "font-size") === "1.125rem"
