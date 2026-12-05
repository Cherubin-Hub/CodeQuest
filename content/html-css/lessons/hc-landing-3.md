---
title: Step 3: Features Grid
kind: theory_practice
xp: 15
---
=== theory
Three feature cards side by side is a classic landing-page pattern. CSS Grid handles it in two lines: `repeat(3, 1fr)` makes three equal columns and `gap` spaces them out, with no margins to juggle.

Then give each card its own look: a white background, a thin border, rounded corners and some padding so the text doesn't touch the edges. Some padding on the whole section keeps the grid away from the screen edges too.
=== task
Below the existing rules, write:

1. `.features` with `padding: 48px 24px;`
2. `.feature-grid` with `display: grid;`, `grid-template-columns: repeat(3, 1fr);` and `gap: 24px;`
3. `.card` with `background-color: #ffffff;`, `border: 1px solid #cbd5e1;`, `border-radius: 12px;` and `padding: 20px;`
=== hint
Add three new rules after `.cta`. Keep the Step 2 rules as they are.
=== starter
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

    /* Step 3: style .features, .feature-grid and .card */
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

    .features {
      padding: 48px 24px;
    }

    .feature-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
    }

    .card {
      background-color: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 20px;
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
expr | .features has padding 48px 24px | css(".features", "padding") === "48px 24px"
expr | .feature-grid is a three-column grid with a 24px gap | css(".feature-grid", "display") === "grid" && css(".feature-grid", "grid-template-columns") === "repeat(3, 1fr)" && css(".feature-grid", "gap") === "24px"
expr | .card has a white background and a 1px solid #cbd5e1 border | color(css(".card", "background-color")) === "#ffffff" && /^1px solid /.test(css(".card", "border") || "") && color((css(".card", "border") || "").replace("1px solid ", "")) === "#cbd5e1"
expr | .card has border-radius 12px and padding 20px | css(".card", "border-radius") === "12px" && css(".card", "padding") === "20px"
expr | The Step 2 hero styles are still there | css(".hero", "display") === "flex" && css(".hero h1", "font-size") === "3rem"
