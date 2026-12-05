---
title: Media Queries
kind: theory_practice
---
=== theory
A three-column grid looks great on a laptop, but on a phone each column becomes a skinny strip. A **media query** lets you apply extra CSS only when a condition is true, such as "the window is 600px wide or less":

```css
.menu {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
}

@media (max-width: 600px) {
  .menu {
    grid-template-columns: 1fr;
  }
}
```

The rules inside `@media (...) { }` are normal CSS rules, just wrapped in an extra pair of braces. On wide screens they are ignored. Once the window is 600px or narrower, they switch on and override the earlier values, so the menu becomes a single column.

Put media queries **after** the base rules, so they win when both apply. Make the Preview narrow to see the change happen.
=== task
The festival lineup has three columns. Below the existing rules, add `@media (max-width: 600px)` containing two rules:

1. `.lineup` with `grid-template-columns: 1fr;`
2. `h1` with `font-size: 1.5rem;`

Keep the existing base rules unchanged.
=== hint
Write `@media (max-width: 600px) { ... }` and put both rules inside its braces.
=== starter
<style>
  h1 {
    font-size: 2.5rem;
  }

  .lineup {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }

  .act {
    background-color: #fde68a;
    padding: 16px;
  }

  /* Add your media query here */
</style>

<h1>Lakeside Sound Festival</h1>
<div class="lineup">
  <div class="act">The Paper Lanterns</div>
  <div class="act">Midnight Ferry</div>
  <div class="act">DJ Pinecone</div>
</div>
=== solution
<style>
  h1 {
    font-size: 2.5rem;
  }

  .lineup {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }

  .act {
    background-color: #fde68a;
    padding: 16px;
  }

  @media (max-width: 600px) {
    .lineup {
      grid-template-columns: 1fr;
    }

    h1 {
      font-size: 1.5rem;
    }
  }
</style>

<h1>Lakeside Sound Festival</h1>
<div class="lineup">
  <div class="act">The Paper Lanterns</div>
  <div class="act">Midnight Ferry</div>
  <div class="act">DJ Pinecone</div>
</div>
=== tests
expr | There is a max-width: 600px media query | mediaRules().some(m => m.includes("max-width: 600px"))
expr | On small screens .lineup has one column | css(".lineup", "grid-template-columns", "max-width: 600px") === "1fr"
expr | On small screens h1 is 1.5rem | css("h1", "font-size", "max-width: 600px") === "1.5rem"
expr | The base styles still use three columns and 2.5rem | css(".lineup", "grid-template-columns") === "repeat(3, 1fr)" && css("h1", "font-size") === "2.5rem"
