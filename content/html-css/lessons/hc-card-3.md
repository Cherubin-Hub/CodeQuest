---
title: Step 3: Typography and Colors
kind: theory_practice
xp: 15
---
=== theory
The box looks good, so now give the card some personality with **type and color**. A warm font, a bakery-orange name and centered text will make it feel like Rosa's.

Setting the font and text color on `body` is a handy trick: every element inside inherits them, so you write them once.

```css
body {
  font-family: Verdana, sans-serif;
  text-align: center;
}
```

Then smaller rules adjust single pieces, like the name or the job title. In the Preview, the avatar, name and links should all line up down the middle of the card.
=== task
Below the `.card` rule, add three new rules:

1. `body` with `font-family: "Trebuchet MS", Arial, sans-serif`, `color: #431407` and `text-align: center`.
2. `h2` with `font-size: 1.75rem` and `color: #c2410c`.
3. `.role` with `font-size: 0.95rem` and `color: #9a3412`.
=== hint
`"Trebuchet MS"` needs quotes because the name has a space in it.
=== starter
<style>
  .card {
    max-width: 320px;
    margin: 40px auto;
    padding: 24px;
    background-color: #fff7ed;
    border-radius: 16px;
  }

  /* Step 3: add the body, h2 and .role rules here */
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
expr | body uses the Trebuchet MS font stack ending in sans-serif | hasFont(css("body", "font-family"), "Trebuchet MS") && hasFont(css("body", "font-family"), "sans-serif")
expr | body has color #431407 and centered text | color(css("body", "color")) === "#431407" && css("body", "text-align") === "center"
expr | h2 has font-size 1.75rem and color #c2410c | css("h2", "font-size") === "1.75rem" && color(css("h2", "color")) === "#c2410c"
expr | .role has font-size 0.95rem and color #9a3412 | css(".role", "font-size") === "0.95rem" && color(css(".role", "color")) === "#9a3412"
expr | The .card box styles are still there | css(".card", "padding") === "24px" && css(".card", "max-width") === "320px"
