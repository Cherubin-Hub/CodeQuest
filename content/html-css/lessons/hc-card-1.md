---
title: Step 1: The Markup
kind: theory_practice
xp: 15
---
=== theory
Time for a project! Over four steps you will build a **profile card** for Rosa, a pastry chef at the Sugar Comet Bakery. People will see her picture, her name, her job and a few links.

Every good page starts with clean HTML, so this step is all structure, no CSS yet. The card is an `article` (it makes sense on its own), and inside it goes:

```html
<article class="card">
  <img class="avatar" src="..." alt="..." width="96" height="96">
  <h2>Name</h2>
  <p class="role">Job title</p>
  <ul class="links">...</ul>
</article>
```

The avatar is already there. It is a tiny SVG picture written right inside `src`, so it works without the internet. In the Preview it looks plain for now; that changes in the next steps.
=== task
Finish Rosa's card. Below the `img`, inside the `article`, add:

1. An `h2` with the text `Rosa Delgado`.
2. A `p` with `class="role"` and the text `Pastry chef at Sugar Comet Bakery`.
3. A `ul` with `class="links"` holding three `li` items, each with one link:
   - `Recipes` linking to `https://example.com/recipes`
   - `Baking classes` linking to `https://example.com/classes`
   - `Contact` linking to `https://example.com/contact`
=== hint
Each list item looks like `<li><a href="https://example.com/recipes">Recipes</a></li>`.
=== starter
<article class="card">
  <img class="avatar" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><circle cx='48' cy='48' r='48' fill='%23fb923c'/><circle cx='48' cy='38' r='16' fill='%23fff7ed'/><rect x='22' y='60' width='52' height='26' rx='13' fill='%23fff7ed'/></svg>" alt="Avatar of Rosa Delgado" width="96" height="96">
  <!-- Add the h2, the role paragraph and the list of links here -->
</article>
=== solution
<article class="card">
  <img class="avatar" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><circle cx='48' cy='48' r='48' fill='%23fb923c'/><circle cx='48' cy='38' r='16' fill='%23fff7ed'/><rect x='22' y='60' width='52' height='26' rx='13' fill='%23fff7ed'/></svg>" alt="Avatar of Rosa Delgado" width="96" height="96">
  <h2>Rosa Delgado</h2>
  <p class="role">Pastry chef at Sugar Comet Bakery</p>
  <ul class="links">
    <li><a href="https://example.com/recipes">Recipes</a></li>
    <li><a href="https://example.com/classes">Baking classes</a></li>
    <li><a href="https://example.com/contact">Contact</a></li>
  </ul>
</article>
=== tests
expr | The card has an h2 that says Rosa Delgado | text(".card h2") === "Rosa Delgado"
expr | The role paragraph has the right text | text(".card p.role") === "Pastry chef at Sugar Comet Bakery"
expr | The ul.links list has three items, each with a link | count(".card ul.links > li") === 3 && count(".card ul.links > li > a") === 3
expr | The links have the right text and addresses | text(".links li:nth-child(1) a") === "Recipes" && attr(".links li:nth-child(1) a", "href") === "https://example.com/recipes" && text(".links li:nth-child(2) a") === "Baking classes" && attr(".links li:nth-child(2) a", "href") === "https://example.com/classes" && text(".links li:nth-child(3) a") === "Contact" && attr(".links li:nth-child(3) a", "href") === "https://example.com/contact"
expr | The avatar image is still first in the card | !!$(".card > img.avatar + h2")
