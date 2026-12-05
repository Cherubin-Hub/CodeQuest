---
title: Borders and Rounded Corners
kind: theory_practice
---
=== theory
The `border` shorthand takes three values: **width**, **style** and **color**.

```css
.coupon {
  border: 2px dashed tomato;
}
```

Common styles are `solid`, `dashed` and `dotted`. The style is the one value you can't skip: without it, no border appears. Like padding and margin, each side has its own property too, such as `border-bottom: 1px solid gray`.

**`border-radius`** rounds the corners. It works even with no border at all, rounding the background instead.

```css
.sticker {
  border-radius: 8px;
}

.dot {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}
```

A radius of `50%` on a square box (equal width and height) turns it into a **circle**. That's how round profile pictures are made. In the Preview, try different radius values and watch the corners soften.
=== task
Style the pet profile:

1. A rule for `.pet-card` with `border` `2px solid #f59e0b` and `border-radius` `12px`.
2. A rule for `.avatar` with `border-radius` `50%`, making the square image round.
3. A rule for `.nickname` with `border-bottom` `3px dotted purple`.
=== hint
The shorthand order is width, style, color: `border: 2px solid #f59e0b;`.
=== starter
<style>
  .pet-card {
    padding: 16px;
  }

  /* Add your border rules here */
</style>

<div class="pet-card">
  <img class="avatar" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><rect width='96' height='96' fill='%23fbbf24'/><circle cx='48' cy='52' r='26' fill='%2392400e'/></svg>" alt="Drawing of Mango the hamster" width="96" height="96">
  <h2>Mango</h2>
  <p>Also known as <span class="nickname">Little Fluff</span>. Loves sunflower seeds.</p>
</div>
=== solution
<style>
  .pet-card {
    padding: 16px;
    border: 2px solid #f59e0b;
    border-radius: 12px;
  }

  .avatar {
    border-radius: 50%;
  }

  .nickname {
    border-bottom: 3px dotted purple;
  }
</style>

<div class="pet-card">
  <img class="avatar" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><rect width='96' height='96' fill='%23fbbf24'/><circle cx='48' cy='52' r='26' fill='%2392400e'/></svg>" alt="Drawing of Mango the hamster" width="96" height="96">
  <h2>Mango</h2>
  <p>Also known as <span class="nickname">Little Fluff</span>. Loves sunflower seeds.</p>
</div>
=== tests
expr | .pet-card border is 2px solid #f59e0b | css(".pet-card", "border") === "2px solid #f59e0b"
expr | .pet-card corners are rounded 12px | css(".pet-card", "border-radius") === "12px"
expr | .avatar is a circle | css(".avatar", "border-radius") === "50%"
expr | .nickname has a 3px dotted purple bottom border | css(".nickname", "border-bottom") === "3px dotted purple"
