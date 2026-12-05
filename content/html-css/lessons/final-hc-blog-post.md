---
title: Final: Blog Post
kind: mastery
xp: 40
gems: 10
---
=== theory
Welcome to the finals! Your first challenge is a complete blog post for **Crumb Notes**, a home baker's diary. It's all about clear, semantic structure and comfortable reading.

One new element: `<blockquote>` marks a quotation taken from someone else, like a tip from a friend. Browsers indent it a little.

```html
<blockquote>
  <p>Be patient. Good bread can't be rushed.</p>
</blockquote>
```

Everything else you already know. Take it one piece at a time and check the Preview as you go.
=== task
Build the page inside `body`:

1. A `header` containing a `p` with `class="blog-name"`: `Crumb Notes`.
2. A `main` containing one `article` with, in this order:
   - an `h1`: `My first sourdough starter`
   - two `h2` headings: `Day one: flour and water` and `Day three: bubbles!`, each followed by at least one `p`
   - a `figure` with an `img` (any `src`, an `alt` that isn't empty) and a `figcaption`
   - a `blockquote` with any quote
   - a `ul` with at least three `li` items
3. A `footer` after `main`, containing a `p` with any text.

Then, in the `<style>` block:

4. `body` with `font-family: Georgia, serif;`
5. `article` with `max-width: 40rem;`, `margin: 0 auto;` and `line-height: 1.6;`
6. `img` with `max-width: 100%;` and `height: auto;`
=== hint
Build the HTML first (header, main with the article, footer), then add the three CSS rules.
=== starter
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Crumb Notes</title>
  <style>
    /* Your CSS goes here */
  </style>
</head>
<body>
  <!-- Build the header, main (with the article) and footer here -->
</body>
</html>
=== solution
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Crumb Notes</title>
  <style>
    body {
      font-family: Georgia, serif;
    }

    article {
      max-width: 40rem;
      margin: 0 auto;
      line-height: 1.6;
    }

    img {
      max-width: 100%;
      height: auto;
    }
  </style>
</head>
<body>
  <header>
    <p class="blog-name">Crumb Notes</p>
  </header>
  <main>
    <article>
      <h1>My first sourdough starter</h1>
      <h2>Day one: flour and water</h2>
      <p>I mixed equal parts flour and lukewarm water in a jar, covered it loosely and left it on the kitchen counter.</p>
      <h2>Day three: bubbles!</h2>
      <p>This morning the jar smelled tangy and tiny bubbles had appeared. It's alive!</p>
      <figure>
        <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='300'><rect width='600' height='300' fill='%23fef3c7'/><rect x='230' y='60' width='140' height='200' rx='20' fill='%23fde68a' stroke='%2392400e' stroke-width='6'/></svg>" alt="A glass jar of bubbly starter" width="600" height="300">
        <figcaption>My starter on day three, already doubled in size.</figcaption>
      </figure>
      <blockquote>
        <p>Feed it every day and it will reward you. My grandmother, on sourdough</p>
      </blockquote>
      <ul>
        <li>500 g strong white flour</li>
        <li>350 ml lukewarm water</li>
        <li>10 g salt</li>
      </ul>
    </article>
  </main>
  <footer>
    <p>Written in a flour-dusted kitchen.</p>
  </footer>
</body>
</html>
=== tests
expr | header, main and footer are in place | text("header p.blog-name") === "Crumb Notes" && count("main > article") === 1 && !!$("header + main") && !!$("main + footer") && count("footer p") >= 1
expr | The article has the h1 and both h2 headings | text("article h1") === "My first sourdough starter" && count("article h2") === 2 && text("article h2:nth-of-type(1)") === "Day one: flour and water" && text("article h2:nth-of-type(2)") === "Day three: bubbles!" && $$("article h2").every(h => !!h.nextElementSibling && h.nextElementSibling.tagName === "P")
expr | The article has a figure with an alt image and caption, a blockquote and a list | !!$("article figure img") && (attr("article figure img", "alt") || "").trim() !== "" && !!$("article figure figcaption") && text("article blockquote") !== "" && count("article ul li") >= 3
expr | body uses Georgia, serif | hasFont(css("body", "font-family"), "Georgia") && hasFont(css("body", "font-family"), "serif")
expr | article and img are styled for reading | css("article", "max-width") === "40rem" && css("article", "margin") === "0 auto" && css("article", "line-height") === "1.6" && css("img", "max-width") === "100%" && css("img", "height") === "auto"
