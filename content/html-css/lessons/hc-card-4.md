---
title: Step 4: Link Buttons
kind: theory_practice
xp: 15
---
=== theory
Last step: turn the plain links into chunky **pill buttons**. First hide the bullets with `list-style: none` and drop the list's built-in left padding. Then give each link padding, a background, no underline and a huge `border-radius` for round ends.

One brand-new trick: `:hover`. Adding it to a selector makes a rule that only applies while the mouse is over the element.

```css
a:hover {
  background-color: #1d4ed8;
}
```

Move your mouse over a button in the Preview to see it change. You will learn more selectors like this in the next chapter.
=== task
Below the `.role` rule, add four rules:

1. `.links` with `list-style: none` and `padding: 0`.
2. `li` with `margin-bottom: 10px`.
3. `a` with `display: inline-block`, `padding: 8px 20px`, `background-color: #c2410c`, `color: #ffffff`, `text-decoration: none` and `border-radius: 999px`.
4. `a:hover` with `background-color: #9a3412`.
=== hint
`display: inline-block` lets the padding on the links push the buttons apart properly.
=== starter
<style>
  .card {
    max-width: 320px;
    margin: 40px auto;
    padding: 24px;
    background-color: #fff7ed;
    border-radius: 16px;
  }

  body {
    font-family: "Trebuchet MS", Arial, sans-serif;
    color: #431407;
    text-align: center;
  }

  h2 {
    font-size: 1.75rem;
    color: #c2410c;
  }

  .role {
    font-size: 0.95rem;
    color: #9a3412;
  }

  /* Step 4: style the list and turn the links into buttons */
</style>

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
=== solution
<style>
  .card {
    max-width: 320px;
    margin: 40px auto;
    padding: 24px;
    background-color: #fff7ed;
    border-radius: 16px;
  }

  body {
    font-family: "Trebuchet MS", Arial, sans-serif;
    color: #431407;
    text-align: center;
  }

  h2 {
    font-size: 1.75rem;
    color: #c2410c;
  }

  .role {
    font-size: 0.95rem;
    color: #9a3412;
  }

  .links {
    list-style: none;
    padding: 0;
  }

  li {
    margin-bottom: 10px;
  }

  a {
    display: inline-block;
    padding: 8px 20px;
    background-color: #c2410c;
    color: #ffffff;
    text-decoration: none;
    border-radius: 999px;
  }

  a:hover {
    background-color: #9a3412;
  }
</style>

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
expr | .links has no bullets and no padding | css(".links", "list-style") === "none" && (css(".links", "padding") === "0" || css(".links", "padding") === "0px")
expr | li has margin-bottom: 10px | css("li", "margin-bottom") === "10px"
expr | Links are inline-block pills with padding 8px 20px and border-radius 999px | css("a", "display") === "inline-block" && css("a", "padding") === "8px 20px" && css("a", "border-radius") === "999px"
expr | Links have a #c2410c background, white text and no underline | color(css("a", "background-color")) === "#c2410c" && color(css("a", "color")) === "#ffffff" && css("a", "text-decoration") === "none"
expr | a:hover changes the background to #9a3412 | color(css("a:hover", "background-color")) === "#9a3412"
