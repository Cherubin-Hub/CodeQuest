---
title: Final: Pricing Table
kind: mastery
xp: 40
gems: 10
---
=== theory
**Basecamp Climbing Gym** needs a pricing section. Visitors should compare three plans at a glance, and the plan the gym recommends should stand out. The markup for the plans is ready; your job is the layout and the polish: put the plans side by side, style them as cards, highlight the middle one and make the buttons react to the mouse.
=== task
1. In the HTML, add the class `featured` to the **second** `article` (so it has `class="plan featured"`).

In the `<style>` block:

2. `.plans` with `display: flex;` and `gap: 24px;` (or, if you prefer Grid, `display: grid;` with `grid-template-columns: repeat(3, 1fr);` and `gap: 24px;`).
3. `.plan` with `flex: 1;`, `border: 2px solid #d1d5db;`, `border-radius: 16px;` and `padding: 24px;`.
4. `.featured` with `border-color: #f97316;` and `transform: scale(1.05);`.
5. In `.button`, add `transition: background-color 0.2s ease;`, then add a `.button:hover` rule with `background-color: #c2410c;`.
=== hint
Put `.featured` after `.plan`, so its `border-color` wins over the grey border.
=== starter
<style>
  .button {
    display: inline-block;
    background-color: #f97316;
    color: white;
    padding: 10px 20px;
    border-radius: 8px;
    text-decoration: none;
    /* Step 5: add the transition here */
  }

  /* Steps 2 to 5: .plans, .plan, .featured and .button:hover */
</style>

<h1>Basecamp Climbing Gym</h1>
<div class="plans">
  <article class="plan">
    <h2>Day Pass</h2>
    <p class="price">$15</p>
    <ul>
      <li>One full day of climbing</li>
      <li>Shoe rental included</li>
    </ul>
    <a class="button" href="https://example.com/day-pass">Choose Day Pass</a>
  </article>
  <article class="plan">
    <h2>Monthly</h2>
    <p class="price">$60</p>
    <ul>
      <li>Unlimited visits</li>
      <li>Two guest passes</li>
      <li>Free intro class</li>
    </ul>
    <a class="button" href="https://example.com/monthly">Choose Monthly</a>
  </article>
  <article class="plan">
    <h2>Annual</h2>
    <p class="price">$600</p>
    <ul>
      <li>Unlimited visits</li>
      <li>Ten guest passes</li>
      <li>Members-only route nights</li>
    </ul>
    <a class="button" href="https://example.com/annual">Choose Annual</a>
  </article>
</div>
=== solution
<style>
  .button {
    display: inline-block;
    background-color: #f97316;
    color: white;
    padding: 10px 20px;
    border-radius: 8px;
    text-decoration: none;
    transition: background-color 0.2s ease;
  }

  .button:hover {
    background-color: #c2410c;
  }

  .plans {
    display: flex;
    gap: 24px;
  }

  .plan {
    flex: 1;
    border: 2px solid #d1d5db;
    border-radius: 16px;
    padding: 24px;
  }

  .featured {
    border-color: #f97316;
    transform: scale(1.05);
  }
</style>

<h1>Basecamp Climbing Gym</h1>
<div class="plans">
  <article class="plan">
    <h2>Day Pass</h2>
    <p class="price">$15</p>
    <ul>
      <li>One full day of climbing</li>
      <li>Shoe rental included</li>
    </ul>
    <a class="button" href="https://example.com/day-pass">Choose Day Pass</a>
  </article>
  <article class="plan featured">
    <h2>Monthly</h2>
    <p class="price">$60</p>
    <ul>
      <li>Unlimited visits</li>
      <li>Two guest passes</li>
      <li>Free intro class</li>
    </ul>
    <a class="button" href="https://example.com/monthly">Choose Monthly</a>
  </article>
  <article class="plan">
    <h2>Annual</h2>
    <p class="price">$600</p>
    <ul>
      <li>Unlimited visits</li>
      <li>Ten guest passes</li>
      <li>Members-only route nights</li>
    </ul>
    <a class="button" href="https://example.com/annual">Choose Annual</a>
  </article>
</div>
=== tests
expr | Only the second plan has the featured class | count(".plan.featured") === 1 && $$(".plans > .plan")[1].classList.contains("featured")
expr | .plans lays the plans out side by side with a 24px gap | (css(".plans", "display") === "flex" || (css(".plans", "display") === "grid" && css(".plans", "grid-template-columns") === "repeat(3, 1fr)")) && css(".plans", "gap") === "24px"
expr | .plan has a 2px solid #d1d5db border, 16px radius and 24px padding | /^2px solid /.test(css(".plan", "border") || "") && color((css(".plan", "border") || "").replace("2px solid ", "")) === "#d1d5db" && css(".plan", "border-radius") === "16px" && css(".plan", "padding") === "24px"
expr | .featured has an orange border and scale(1.05) | color(css(".featured", "border-color")) === "#f97316" && css(".featured", "transform") === "scale(1.05)"
expr | .button has a transition and a #c2410c hover | (css(".button", "transition") === "background-color 0.2s ease" || css(".button", "transition") === "background-color 200ms ease") && color(css(".button:hover", "background-color")) === "#c2410c"
