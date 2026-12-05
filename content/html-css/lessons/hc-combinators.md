---
title: Combinators
kind: theory_practice
---
=== theory
So far each selector picked elements by tag, class or id. **Combinators** pick elements by *where they sit* compared to other elements.

| Selector | Picks |
|---|---|
| `.menu a` | every `a` anywhere inside `.menu` (descendant) |
| `.menu > a` | only `a` elements that are direct children of `.menu` |
| `h2 + p` | the `p` that comes right after an `h2` (adjacent sibling) |

```css
.exhibit p {
  color: #334155;
}

h2 + p {
  font-size: 1.25rem;
}
```

A space means "somewhere inside", `>` means "directly inside", and `+` means "right next to, after". Combinators let you style things without adding a class to every single element. In the Preview, only the paragraph straight after the heading grows bigger.
=== task
Write three rules in the `<style>` block:

1. Descendant: `.exhibit p` with `color: #334155`.
2. Child: `.facts > li` with `font-weight: bold`.
3. Adjacent sibling: `h2 + p` with `font-size: 1.25rem`.

Don't add any classes to the HTML.
=== hint
Write the selectors exactly as shown, for example `.facts > li { font-weight: bold; }`.
=== starter
<style>
  /* Write your three rules here */
</style>

<section class="exhibit">
  <h2>Hall of Meteorites</h2>
  <p>Hold a rock that fell from space long before the dinosaurs.</p>
  <p>Open every day from 10:00 to 17:00.</p>
  <ul class="facts">
    <li>Heaviest piece: 60 kg</li>
    <li>Oldest piece: 4.5 billion years</li>
  </ul>
</section>
=== solution
<style>
  .exhibit p {
    color: #334155;
  }

  .facts > li {
    font-weight: bold;
  }

  h2 + p {
    font-size: 1.25rem;
  }
</style>

<section class="exhibit">
  <h2>Hall of Meteorites</h2>
  <p>Hold a rock that fell from space long before the dinosaurs.</p>
  <p>Open every day from 10:00 to 17:00.</p>
  <ul class="facts">
    <li>Heaviest piece: 60 kg</li>
    <li>Oldest piece: 4.5 billion years</li>
  </ul>
</section>
=== tests
expr | .exhibit p has color #334155 | color(css(".exhibit p", "color")) === "#334155"
expr | .facts > li is bold | css(".facts > li", "font-weight") === "bold" || css(".facts > li", "font-weight") === "700"
expr | h2 + p has font-size 1.25rem | css("h2 + p", "font-size") === "1.25rem"
expr | No new classes were added to the HTML | count("[class]") === 2
