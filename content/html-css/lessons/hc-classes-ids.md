---
title: Classes and IDs
kind: theory_practice
---
=== theory
Type selectors style *every* element of a kind. To style just some of them, give those elements a label.

- A **class** is a reusable label: `class="win"`. In CSS, select it with a dot: `.win`. Many elements can share a class, and one element can have several classes separated by spaces: `class="win home"`.
- An **id** is a one-of-a-kind name: `id="next-match"`. In CSS, select it with a hash: `#next-match`. Each id may appear only once per page.

```css
.sold-out {
  color: gray;
}

#todays-pick {
  color: crimson;
}
```

```html
<li class="sold-out">Rye loaf</li>
<p id="todays-pick">Try the fig scone!</p>
```

For styling, **prefer classes**. They can be reused, and they are easier to override later. Save ids for things that truly appear once, like a jump-link target.
=== task
The sports club page already has a `.home` rule. Now:

1. Give the first and third `li` the class `win`. The third one should have **both** classes: `class="win home"`.
2. Write a rule for `.win` that sets `color` to `green`.
3. Give the `p` the id `next-match`, and write a rule for `#next-match` that sets `color` to `darkorange`.
=== hint
Classes go in the HTML tag (`<li class="win">`), and the CSS selector starts with a dot (`.win { ... }`).
=== starter
<style>
  .home {
    font-style: italic;
  }

  /* Add the .win and #next-match rules here */
</style>

<h2>Riverside Rovers: Results</h2>
<ul>
  <li>Rovers 3 – 1 Hawks</li>
  <li>Rovers 0 – 2 Falcons</li>
  <li>Rovers 4 – 0 Otters</li>
</ul>
<p>Next match: Saturday at 3 pm</p>
=== solution
<style>
  .home {
    font-style: italic;
  }

  .win {
    color: green;
  }

  #next-match {
    color: darkorange;
  }
</style>

<h2>Riverside Rovers: Results</h2>
<ul>
  <li class="win">Rovers 3 – 1 Hawks</li>
  <li>Rovers 0 – 2 Falcons</li>
  <li class="win home">Rovers 4 – 0 Otters</li>
</ul>
<p id="next-match">Next match: Saturday at 3 pm</p>
=== tests
expr | The first and third li have the class win | count("li.win") === 2 && !!$("li:nth-child(1).win") && !!$("li:nth-child(3).win")
expr | The third li also has the class home | !!$("li:nth-child(3).win.home")
expr | .win is green | color(css(".win", "color")) === "#008000"
expr | The p has the id next-match and is darkorange | !!$("p#next-match") && color(css("#next-match", "color")) === "#ff8c00"
