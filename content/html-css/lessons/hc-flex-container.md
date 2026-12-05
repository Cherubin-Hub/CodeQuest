---
title: Flex Containers
kind: theory_practice
---
=== theory
**Flexbox** is a layout tool for lining things up in a row or a column. You switch it on for a *parent* with `display: flex`. That parent becomes a **flex container**, and its direct children become **flex items**.

```css
.crew {
  display: flex;
}
```

By default the items sit side by side in a **row**, even block elements like `div`. To stack them top to bottom instead, change the direction:

```css
.checklist {
  display: flex;
  flex-direction: column;
}
```

`flex-direction` can be `row` (default), `column`, `row-reverse` or `column-reverse`. The direction you choose is called the **main axis**; the next lessons line items up along it. In the Preview, the crew badges should form a row and the checklist a neat column.
=== task
Write two rules:

1. `.crew` with `display: flex`.
2. `.checklist` with `display: flex` and `flex-direction: column`.
=== hint
Flex goes on the parent: `.crew`, not the `span` elements inside it.
=== starter
<style>
  .crew span,
  .checklist span {
    padding: 8px 12px;
    margin: 4px;
    background-color: #e0e7ff;
    border-radius: 8px;
  }

  /* Write your .crew and .checklist rules here */
</style>

<h2>Mission Orion-7</h2>
<div class="crew">
  <span>Captain Ade</span>
  <span>Pilot Mei</span>
  <span>Engineer Lars</span>
</div>

<h3>Launch checklist</h3>
<div class="checklist">
  <span>Fuel tanks full</span>
  <span>Helmets sealed</span>
  <span>Snacks on board</span>
</div>
=== solution
<style>
  .crew span,
  .checklist span {
    padding: 8px 12px;
    margin: 4px;
    background-color: #e0e7ff;
    border-radius: 8px;
  }

  .crew {
    display: flex;
  }

  .checklist {
    display: flex;
    flex-direction: column;
  }
</style>

<h2>Mission Orion-7</h2>
<div class="crew">
  <span>Captain Ade</span>
  <span>Pilot Mei</span>
  <span>Engineer Lars</span>
</div>

<h3>Launch checklist</h3>
<div class="checklist">
  <span>Fuel tanks full</span>
  <span>Helmets sealed</span>
  <span>Snacks on board</span>
</div>
=== tests
expr | .crew is a flex container | css(".crew", "display") === "flex"
expr | .checklist is a flex container | css(".checklist", "display") === "flex"
expr | .checklist stacks its items in a column | css(".checklist", "flex-direction") === "column"
expr | Both groups still have three items | count(".crew > span") === 3 && count(".checklist > span") === 3
