---
title: Step 2: The Card Box
kind: theory_practice
xp: 15
---
=== theory
Right now Rosa's card is just content floating on a white page. Let's turn it into a real **card**: a soft-colored box with breathing room inside and rounded corners.

Everything you need comes from the box model chapter:

```css
.card {
  max-width: 320px;   /* never wider than this */
  margin: 40px auto;  /* space above/below, centered sideways */
  padding: 24px;      /* room between the edge and the content */
}
```

`margin: ... auto` only centers a box that has a width or max-width, which is why both go together. Watch the Preview: the card should shrink to a neat column in the middle of the page.
=== task
In the `<style>` block, write a rule for `.card` with these five declarations:

- `max-width: 320px`
- `margin: 40px auto`
- `padding: 24px`
- `background-color: #fff7ed`
- `border-radius: 16px`
=== hint
Put all five declarations inside `.card { ... }`, one per line, each ending with `;`.
=== starter
<style>
  /* Step 2: style the .card box here */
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
expr | .card has max-width: 320px | css(".card", "max-width") === "320px"
expr | .card is centered with margin: 40px auto | css(".card", "margin") === "40px auto"
expr | .card has padding: 24px | css(".card", "padding") === "24px"
expr | .card has the #fff7ed background | color(css(".card", "background-color")) === "#fff7ed"
expr | .card has border-radius: 16px | css(".card", "border-radius") === "16px"
