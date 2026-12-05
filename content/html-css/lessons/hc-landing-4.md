---
title: Step 4: Responsive and Polish
kind: theory_practice
xp: 15
---
=== theory
Last step! Three cards in a row are too cramped on a phone, so a media query stacks them into one column on small screens and shrinks the big heading.

Then the finishing touches: move the brand colors into CSS variables, so a future rebrand is a two-line change, and give the button a smooth hover with a transition. Narrow the Preview to check the stacked layout, then hover the button.
=== task
1. At the top of the `<style>` block, add `:root` with `--brand: #0369a1;` and `--sky: #e0f2fe;`.
2. Change the `background-color` of `.hero` to `var(--sky)` and of `.cta` to `var(--brand)`.
3. In `.cta`, add `transition: background-color 0.3s ease;`.
4. Add a `.cta:hover` rule with `background-color: #075985;`.
5. At the end, add `@media (max-width: 700px)` containing `.feature-grid` with `grid-template-columns: 1fr;` and `.hero h1` with `font-size: 2rem;`.
=== hint
The variables replace the two hex colors you wrote earlier. The media query goes after every other rule so it wins on small screens.
=== starter
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Pebble Weather Station</title>
  <style>
    /* Step 4: add the :root brand variables here */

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

    /* Step 4: add .cta:hover and the media query here */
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
    :root {
      --brand: #0369a1;
      --sky: #e0f2fe;
    }

    .hero {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 60vh;
      text-align: center;
      background-color: var(--sky);
    }

    .hero h1 {
      font-size: 3rem;
    }

    .cta {
      background-color: var(--brand);
      color: white;
      padding: 12px 24px;
      border-radius: 999px;
      text-decoration: none;
      transition: background-color 0.3s ease;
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

    .cta:hover {
      background-color: #075985;
    }

    @media (max-width: 700px) {
      .feature-grid {
        grid-template-columns: 1fr;
      }

      .hero h1 {
        font-size: 2rem;
      }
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
expr | :root declares --brand #0369a1 and --sky #e0f2fe | color(cssVar("--brand")) === "#0369a1" && color(cssVar("--sky")) === "#e0f2fe"
expr | .hero uses var(--sky) and .cta uses var(--brand) | css(".hero", "background-color") === "var(--sky)" && css(".cta", "background-color") === "var(--brand)"
expr | .cta has a background-color transition and a #075985 hover | (css(".cta", "transition") === "background-color 0.3s ease" || css(".cta", "transition") === "background-color 300ms ease") && color(css(".cta:hover", "background-color")) === "#075985"
expr | Below 700px the feature grid has one column | css(".feature-grid", "grid-template-columns", "max-width: 700px") === "1fr" && css(".feature-grid", "grid-template-columns") === "repeat(3, 1fr)"
expr | Below 700px the hero heading is 2rem | css(".hero h1", "font-size", "max-width: 700px") === "2rem" && css(".hero h1", "font-size") === "3rem"
