---
title: Step 2: Hero with Flexbox
kind: theory_practice
xp: 15
---
=== theory
The hero is the first thing visitors see, so it should be big, centered and calm. Flexbox makes centering easy: turn the hero into a flex container, stack its children with `flex-direction: column`, and center them both ways with `align-items` and `justify-content`. A `min-height` in `vh` gives it room to breathe on any screen.

The call-to-action link becomes a pill-shaped button: padding, a strong background, rounded corners and no underline.
=== task
In the `<style>` block, write:

1. `.hero` with `display: flex;`, `flex-direction: column;`, `align-items: center;`, `justify-content: center;`, `min-height: 60vh;`, `text-align: center;` and `background-color: #e0f2fe;`
2. `.hero h1` with `font-size: 3rem;`
3. `.cta` with `background-color: #0369a1;`, `color: white;`, `padding: 12px 24px;`, `border-radius: 999px;` and `text-decoration: none;`
=== hint
Three rules: `.hero`, `.hero h1` and `.cta`. The HTML doesn't change in this step.
=== starter
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Pebble Weather Station</title>
  <style>
    /* Step 2: style .hero, .hero h1 and the .cta button */
  </style>
</head>
<body>
  <header class="site-header">
    <a class="logo" href="#top">Pebble</a>
    <nav>
      <ul class="nav-links">
        <li><a href="#features">Features</a></li>
        <li><a href="#buy">Pre-order</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <section class="hero" id="top">
      <h1>Your window, now a weather station</h1>
      <p>Pebble measures temperature, wind and rain from your window sill.</p>
      <a class="cta" href="#buy">Pre-order Pebble</a>
    </section>
    <section class="features" id="features">
      <h2>Why Pebble?</h2>
      <div class="feature-grid">
        <article class="card">
          <h3>Tiny</h3>
          <p>Smaller than a coffee mug and lighter than an apple.</p>
        </article>
        <article class="card">
          <h3>Solar powered</h3>
          <p>A little panel on top keeps it running all year.</p>
        </article>
        <article class="card">
          <h3>Always honest</h3>
          <p>Readings come from your own window, not a city miles away.</p>
        </article>
      </div>
    </section>
  </main>
  <footer id="buy">
    <p>Pebble ships in spring 2027.</p>
  </footer>
</body>
</html>
=== solution
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Pebble Weather Station</title>
  <style>
    .hero {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 60vh;
      text-align: center;
      background-color: #e0f2fe;
    }

    .hero h1 {
      font-size: 3rem;
    }

    .cta {
      background-color: #0369a1;
      color: white;
      padding: 12px 24px;
      border-radius: 999px;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <header class="site-header">
    <a class="logo" href="#top">Pebble</a>
    <nav>
      <ul class="nav-links">
        <li><a href="#features">Features</a></li>
        <li><a href="#buy">Pre-order</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <section class="hero" id="top">
      <h1>Your window, now a weather station</h1>
      <p>Pebble measures temperature, wind and rain from your window sill.</p>
      <a class="cta" href="#buy">Pre-order Pebble</a>
    </section>
    <section class="features" id="features">
      <h2>Why Pebble?</h2>
      <div class="feature-grid">
        <article class="card">
          <h3>Tiny</h3>
          <p>Smaller than a coffee mug and lighter than an apple.</p>
        </article>
        <article class="card">
          <h3>Solar powered</h3>
          <p>A little panel on top keeps it running all year.</p>
        </article>
        <article class="card">
          <h3>Always honest</h3>
          <p>Readings come from your own window, not a city miles away.</p>
        </article>
      </div>
    </section>
  </main>
  <footer id="buy">
    <p>Pebble ships in spring 2027.</p>
  </footer>
</body>
</html>
=== tests
expr | .hero is a column flex container | css(".hero", "display") === "flex" && css(".hero", "flex-direction") === "column"
expr | .hero centers its content | css(".hero", "align-items") === "center" && css(".hero", "justify-content") === "center" && css(".hero", "text-align") === "center"
expr | .hero has min-height 60vh and background #e0f2fe | css(".hero", "min-height") === "60vh" && color(css(".hero", "background-color")) === "#e0f2fe"
expr | .hero h1 is 3rem | css(".hero h1", "font-size") === "3rem"
expr | .cta is a pill button | color(css(".cta", "background-color")) === "#0369a1" && color(css(".cta", "color")) === "#ffffff" && css(".cta", "padding") === "12px 24px" && css(".cta", "border-radius") === "999px" && css(".cta", "text-decoration") === "none"
