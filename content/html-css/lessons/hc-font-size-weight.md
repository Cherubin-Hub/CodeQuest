---
title: Font Size and Weight
kind: theory_practice
---
=== theory
Two properties control how big and how heavy text is.

**`font-size`** takes a length. The two you'll use most:

- `px` (pixels): a fixed size, like `18px`.
- `rem`: relative to the browser's base font size, usually 16px. So `1rem` is 16px and `2rem` is 32px. If a visitor sets their browser to bigger text, `rem` sizes grow with it, which makes `rem` the friendlier choice.

**`font-weight`** sets thickness. You can use keywords (`normal`, `bold`) or numbers from `100` (thin) to `900` (extra heavy). `400` equals normal and `700` equals bold. Not every font has every weight, so the browser picks the closest one it has.

```css
.price {
  font-size: 1.25rem;
  font-weight: 700;
}

.fine-print {
  font-size: 12px;
  font-weight: 300;
}
```

In the Preview, check that headings still look more important than body text: size and weight build the page's visual hierarchy.
=== task
Style the festival line-up:

1. A rule for `h1` that sets `font-size` to `2.5rem`.
2. A rule for `.headliner` that sets `font-size` to `1.5rem` and `font-weight` to `700`.
3. A rule for `.note` that sets `font-size` to `14px` and `font-weight` to `300`.
=== hint
Each rule gets its own braces. `.headliner` needs two declarations: `font-size: 1.5rem;` and `font-weight: 700;`.
=== starter
<style>
  /* Write your rules here */
</style>

<h1>Sunset Sounds Festival</h1>
<p class="headliner">Headliner: The Velvet Comets</p>
<ul>
  <li>Paper Lanterns</li>
  <li>DJ Marmalade</li>
  <li>The Brass Foxes</li>
</ul>
<p class="note">Line-up may change. Bring sunscreen.</p>
=== solution
<style>
  h1 {
    font-size: 2.5rem;
  }

  .headliner {
    font-size: 1.5rem;
    font-weight: 700;
  }

  .note {
    font-size: 14px;
    font-weight: 300;
  }
</style>

<h1>Sunset Sounds Festival</h1>
<p class="headliner">Headliner: The Velvet Comets</p>
<ul>
  <li>Paper Lanterns</li>
  <li>DJ Marmalade</li>
  <li>The Brass Foxes</li>
</ul>
<p class="note">Line-up may change. Bring sunscreen.</p>
=== tests
expr | h1 is 2.5rem | css("h1", "font-size") === "2.5rem"
expr | .headliner is 1.5rem | css(".headliner", "font-size") === "1.5rem"
expr | .headliner is weight 700 | css(".headliner", "font-weight") === "700" || css(".headliner", "font-weight") === "bold"
expr | .note is 14px with weight 300 | css(".note", "font-size") === "14px" && css(".note", "font-weight") === "300"
