---
title: Step 1: Semantic Skeleton
kind: theory_practice
xp: 15
---
=== theory
In this project you'll build a landing page for **Pebble**, a pocket-sized weather station that sits on your window sill. A landing page has one job: explain a product quickly and invite the visitor to act.

We start with clean, semantic HTML. The `header` with its `nav` is already there. You'll add a `main` holding two `section`s, a **hero** (the big welcome area at the top) and a **features** area with three cards, followed by a `footer`. No styling yet: good structure first, looks later.
=== task
Below the `header`, add:

1. A `main` element.
2. Inside `main`, a `section` with `class="hero"` and `id="top"` containing:
   - an `h1`: `Your window, now a weather station`
   - a `p`: `Pebble measures temperature, wind and rain from your window sill.`
   - an `a` with `class="cta"` and `href="#buy"`: `Pre-order Pebble`
3. Still inside `main`, after the hero, a `section` with `class="features"` and `id="features"` containing:
   - an `h2`: `Why Pebble?`
   - a `div` with `class="feature-grid"` holding three `article` elements with `class="card"`. Each card has an `h3` and a `p`. The `h3` texts, in order: `Tiny`, `Solar powered`, `Always honest`. The paragraphs can say anything you like.
4. After `main`, a `footer` with `id="buy"` containing a `p`: `Pebble ships in spring 2027.`
=== hint
The order inside `body` is: `header`, then `main` (hero section, features section), then `footer`.
=== starter
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Pebble Weather Station</title>
  <style>
    /* Styles arrive in Step 2 */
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
  <!-- Step 1: add main (hero and features sections) and the footer below -->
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
    /* Styles arrive in Step 2 */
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
expr | There is one main with a hero section and a features section | count("main") === 1 && !!$("main > section.hero#top") && !!$("main > section.features#features") && !!$("section.hero + section.features")
expr | The hero has the heading, paragraph and call-to-action link | text(".hero h1") === "Your window, now a weather station" && text(".hero p") === "Pebble measures temperature, wind and rain from your window sill." && attr(".hero a.cta", "href") === "#buy" && text(".hero a.cta") === "Pre-order Pebble"
expr | The features section has the h2 and three cards | text(".features h2") === "Why Pebble?" && count(".features .feature-grid > article.card") === 3 && count(".card > h3") === 3 && count(".card > p") === 3
expr | The card headings are Tiny, Solar powered, Always honest | $$(".card h3").map(h => h.textContent.trim()).join("|") === "Tiny|Solar powered|Always honest"
expr | A footer with id buy follows main | !!$("main + footer#buy") && text("footer p") === "Pebble ships in spring 2027."
