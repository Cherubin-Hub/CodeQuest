---
title: Responsive Images
kind: theory_practice
---
=== theory
An image with `width="800"` stays 800px wide even on a 360px phone screen, so it spills off the side. Two declarations fix that for every image on the page:

```css
img {
  max-width: 100%;
  height: auto;
}
```

- `max-width: 100%` means "never wider than your container". Big images shrink, small ones keep their size.
- `height: auto` keeps the proportions, so the picture doesn't get squashed.

Sometimes you want images in an exact box, like square thumbnails. Forcing a width and height can stretch the picture. `object-fit: cover` fills the box and trims the edges instead:

```css
.avatar {
  width: 100px;
  height: 100px;
  object-fit: cover;
}
```

`object-fit: contain` does the opposite: the whole image fits inside the box, leaving empty space if needed. Shrink the Preview to see the big banner scale down.
=== task
1. Write an `img` rule with `max-width: 100%;` and `height: auto;`.
2. Write a `.thumb` rule with `width: 120px;`, `height: 120px;` and `object-fit: cover;`.
=== hint
Two separate rules: `img { ... }` and `.thumb { ... }`. The `.thumb` rule comes after the `img` rule.
=== starter
<style>
  /* Step 1: make every img shrink to fit */

  /* Step 2: square thumbnails with .thumb */
</style>

<h1>Spoke &amp; Chain Bike Shop</h1>
<img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='900' height='300'><rect width='900' height='300' fill='%230ea5e9'/><circle cx='300' cy='200' r='70' fill='none' stroke='white' stroke-width='12'/><circle cx='600' cy='200' r='70' fill='none' stroke='white' stroke-width='12'/></svg>" alt="Blue banner with two bicycle wheels" width="900" height="300">
<h2>This week's picks</h2>
<img class="thumb" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='120'><rect width='200' height='120' fill='%23f97316'/></svg>" alt="Orange city bike" width="200" height="120">
<img class="thumb" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='120'><rect width='200' height='120' fill='%2322c55e'/></svg>" alt="Green mountain bike" width="200" height="120">
=== solution
<style>
  img {
    max-width: 100%;
    height: auto;
  }

  .thumb {
    width: 120px;
    height: 120px;
    object-fit: cover;
  }
</style>

<h1>Spoke &amp; Chain Bike Shop</h1>
<img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='900' height='300'><rect width='900' height='300' fill='%230ea5e9'/><circle cx='300' cy='200' r='70' fill='none' stroke='white' stroke-width='12'/><circle cx='600' cy='200' r='70' fill='none' stroke='white' stroke-width='12'/></svg>" alt="Blue banner with two bicycle wheels" width="900" height="300">
<h2>This week's picks</h2>
<img class="thumb" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='120'><rect width='200' height='120' fill='%23f97316'/></svg>" alt="Orange city bike" width="200" height="120">
<img class="thumb" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='120'><rect width='200' height='120' fill='%2322c55e'/></svg>" alt="Green mountain bike" width="200" height="120">
=== tests
expr | img has max-width: 100% | css("img", "max-width") === "100%"
expr | img has height: auto | css("img", "height") === "auto"
expr | .thumb is 120px by 120px | css(".thumb", "width") === "120px" && css(".thumb", "height") === "120px"
expr | .thumb uses object-fit: cover | css(".thumb", "object-fit") === "cover"
