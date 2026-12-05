---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to put the whole chapter together! The Ridgeline Hiking Club wants its trail page to look good on a phone in a backpack **and** on a big screen at the club house. You'll use relative units, responsive images and a mobile-first media query. Build it step by step and check the Preview at different widths as you go.
=== task
Write these rules in the `<style>` block, mobile first:

1. `img`: `max-width: 100%;` and `height: auto;`
2. `.page`: `max-width: 60rem;`, `margin: 0 auto;` and `padding: 1rem;`
3. `.trails`: `display: grid;`, `grid-template-columns: 1fr;` and `gap: 1rem;`
4. After those, `@media (min-width: 700px)` containing:
   - `.trails` with `grid-template-columns: repeat(3, 1fr);`
   - `h1` with `font-size: 2.5rem;`
=== hint
Base rules first (they are the phone layout), then one `@media (min-width: 700px) { ... }` block holding the two wider-screen rules.
=== starter
<style>
  /* Your mobile-first CSS goes here */
</style>

<div class="page">
  <h1>Ridgeline Hiking Club</h1>
  <div class="trails">
    <article class="trail">
      <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='360'><rect width='600' height='360' fill='%2386efac'/><polygon points='0,360 220,120 420,360' fill='%23166534'/></svg>" alt="Green hills with a dark peak" width="600" height="360">
      <h2>Fern Gully Loop</h2>
      <p>4 km, easy, great for a lazy Sunday.</p>
    </article>
    <article class="trail">
      <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='360'><rect width='600' height='360' fill='%23bae6fd'/><polygon points='100,360 330,60 560,360' fill='%2364748b'/></svg>" alt="Grey mountain under a pale sky" width="600" height="360">
      <h2>Eagle Crag Climb</h2>
      <p>11 km, hard, bring extra water.</p>
    </article>
    <article class="trail">
      <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='360'><rect width='600' height='360' fill='%23fde68a'/><rect y='250' width='600' height='110' fill='%230ea5e9'/></svg>" alt="Sunny beach and blue water" width="600" height="360">
      <h2>Cove Path</h2>
      <p>7 km, medium, ends at a quiet beach.</p>
    </article>
  </div>
</div>
=== solution
<style>
  img {
    max-width: 100%;
    height: auto;
  }

  .page {
    max-width: 60rem;
    margin: 0 auto;
    padding: 1rem;
  }

  .trails {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  @media (min-width: 700px) {
    .trails {
      grid-template-columns: repeat(3, 1fr);
    }

    h1 {
      font-size: 2.5rem;
    }
  }
</style>

<div class="page">
  <h1>Ridgeline Hiking Club</h1>
  <div class="trails">
    <article class="trail">
      <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='360'><rect width='600' height='360' fill='%2386efac'/><polygon points='0,360 220,120 420,360' fill='%23166534'/></svg>" alt="Green hills with a dark peak" width="600" height="360">
      <h2>Fern Gully Loop</h2>
      <p>4 km, easy, great for a lazy Sunday.</p>
    </article>
    <article class="trail">
      <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='360'><rect width='600' height='360' fill='%23bae6fd'/><polygon points='100,360 330,60 560,360' fill='%2364748b'/></svg>" alt="Grey mountain under a pale sky" width="600" height="360">
      <h2>Eagle Crag Climb</h2>
      <p>11 km, hard, bring extra water.</p>
    </article>
    <article class="trail">
      <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='360'><rect width='600' height='360' fill='%23fde68a'/><rect y='250' width='600' height='110' fill='%230ea5e9'/></svg>" alt="Sunny beach and blue water" width="600" height="360">
      <h2>Cove Path</h2>
      <p>7 km, medium, ends at a quiet beach.</p>
    </article>
  </div>
</div>
=== tests
expr | Images shrink to fit (max-width 100%, height auto) | css("img", "max-width") === "100%" && css("img", "height") === "auto"
expr | .page has max-width 60rem, margin 0 auto and padding 1rem | css(".page", "max-width") === "60rem" && css(".page", "margin") === "0 auto" && css(".page", "padding") === "1rem"
expr | .trails is a one-column grid with a 1rem gap | css(".trails", "display") === "grid" && css(".trails", "grid-template-columns") === "1fr" && css(".trails", "gap") === "1rem"
expr | From 700px up, .trails has three columns | css(".trails", "grid-template-columns", "min-width: 700px") === "repeat(3, 1fr)"
expr | From 700px up, h1 is 2.5rem | css("h1", "font-size", "min-width: 700px") === "2.5rem"
