---
title: Final: Photo Gallery
kind: mastery
xp: 40
gems: 10
---
=== theory
Last challenge! The **Night Owls Astronomy Club** wants to show off its members' best sky photos. Build a responsive gallery: four photos in a row on big screens, two on smaller ones, each with a caption and a gentle zoom when you hover over it. Three photos are in place; you'll add the fourth and write the CSS. Resize the Preview and hover the photos to test your work.
=== task
1. Inside `.gallery`, after the third `figure`, add a fourth `figure` with an `img` whose `alt` is `Green aurora over a lake` (any `src`) and a `figcaption` with the text `Aurora, March`.

In the `<style>` block:

2. `.gallery` with `display: grid;`, `grid-template-columns: repeat(4, 1fr);` and `gap: 16px;`
3. `.gallery img` with `width: 100%;`, `height: 180px;` and `object-fit: cover;`
4. `figure` with `margin: 0;` and `transition: transform 0.3s ease;`, plus a `figure:hover` rule with `transform: scale(1.03);`
5. At the end, `@media (max-width: 800px)` containing `.gallery` with `grid-template-columns: repeat(2, 1fr);`
=== hint
Copy one of the existing figures for step 1 and change its `alt` and caption. The media query goes after all the other rules.
=== starter
<style>
  /* Your gallery CSS goes here */
</style>

<h1>Night Owls Astronomy Club</h1>
<div class="gallery">
  <figure>
    <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200'><rect width='300' height='200' fill='%23111827'/><circle cx='150' cy='100' r='50' fill='%23e5e7eb'/></svg>" alt="Full moon on a black sky" width="300" height="200">
    <figcaption>Full moon, January</figcaption>
  </figure>
  <figure>
    <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200'><rect width='300' height='200' fill='%231e1b4b'/><circle cx='60' cy='50' r='3' fill='white'/><circle cx='200' cy='80' r='2' fill='white'/><circle cx='120' cy='150' r='3' fill='white'/><circle cx='250' cy='30' r='2' fill='white'/></svg>" alt="Scattered stars on a dark blue sky" width="300" height="200">
    <figcaption>Winter stars</figcaption>
  </figure>
  <figure>
    <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200'><rect width='300' height='200' fill='%230f172a'/><circle cx='150' cy='100' r='40' fill='%23f59e0b'/><ellipse cx='150' cy='100' rx='75' ry='14' fill='none' stroke='%23fde68a' stroke-width='5'/></svg>" alt="Saturn and its rings" width="300" height="200">
    <figcaption>Saturn through the club telescope</figcaption>
  </figure>
  <!-- Step 1: add the fourth figure here -->
</div>
=== solution
<style>
  .gallery {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }

  .gallery img {
    width: 100%;
    height: 180px;
    object-fit: cover;
  }

  figure {
    margin: 0;
    transition: transform 0.3s ease;
  }

  figure:hover {
    transform: scale(1.03);
  }

  @media (max-width: 800px) {
    .gallery {
      grid-template-columns: repeat(2, 1fr);
    }
  }
</style>

<h1>Night Owls Astronomy Club</h1>
<div class="gallery">
  <figure>
    <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200'><rect width='300' height='200' fill='%23111827'/><circle cx='150' cy='100' r='50' fill='%23e5e7eb'/></svg>" alt="Full moon on a black sky" width="300" height="200">
    <figcaption>Full moon, January</figcaption>
  </figure>
  <figure>
    <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200'><rect width='300' height='200' fill='%231e1b4b'/><circle cx='60' cy='50' r='3' fill='white'/><circle cx='200' cy='80' r='2' fill='white'/><circle cx='120' cy='150' r='3' fill='white'/><circle cx='250' cy='30' r='2' fill='white'/></svg>" alt="Scattered stars on a dark blue sky" width="300" height="200">
    <figcaption>Winter stars</figcaption>
  </figure>
  <figure>
    <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200'><rect width='300' height='200' fill='%230f172a'/><circle cx='150' cy='100' r='40' fill='%23f59e0b'/><ellipse cx='150' cy='100' rx='75' ry='14' fill='none' stroke='%23fde68a' stroke-width='5'/></svg>" alt="Saturn and its rings" width="300" height="200">
    <figcaption>Saturn through the club telescope</figcaption>
  </figure>
  <figure>
    <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200'><rect width='300' height='200' fill='%23022c22'/><path d='M0 120 Q75 40 150 100 T300 70 L300 140 L0 140 Z' fill='%2334d399' opacity='0.7'/><rect y='140' width='300' height='60' fill='%23164e63'/></svg>" alt="Green aurora over a lake" width="300" height="200">
    <figcaption>Aurora, March</figcaption>
  </figure>
</div>
=== tests
expr | The gallery has a fourth figure with the aurora photo and caption | count(".gallery > figure") === 4 && attr(".gallery > figure:nth-child(4) img", "alt") === "Green aurora over a lake" && text(".gallery > figure:nth-child(4) figcaption") === "Aurora, March"
expr | .gallery is a four-column grid with a 16px gap | css(".gallery", "display") === "grid" && css(".gallery", "grid-template-columns") === "repeat(4, 1fr)" && css(".gallery", "gap") === "16px"
expr | .gallery img fills a 180px tall box with object-fit cover | css(".gallery img", "width") === "100%" && css(".gallery img", "height") === "180px" && css(".gallery img", "object-fit") === "cover"
expr | figure has margin 0, a transform transition and scales to 1.03 on hover | css("figure", "margin") === "0" && (css("figure", "transition") === "transform 0.3s ease" || css("figure", "transition") === "transform 300ms ease") && css("figure:hover", "transform") === "scale(1.03)"
expr | Below 800px the gallery has two columns | css(".gallery", "grid-template-columns", "max-width: 800px") === "repeat(2, 1fr)"
