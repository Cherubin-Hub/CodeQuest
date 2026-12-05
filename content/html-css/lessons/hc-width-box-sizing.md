---
title: Width and Box Sizing
kind: theory_practice
---
=== theory
`width` sets how wide a box is, and `max-width` sets a limit it can't grow past. Together they make flexible boxes: `width: 100%` fills the space available, while `max-width: 500px` stops it from getting too wide on a big screen.

There's a surprise waiting, though. By default, `width` only measures the **content**. Padding and border are added *on top*: a box with `width: 300px`, `padding: 20px` and a `2px` border is really 344px wide!

The fix is `box-sizing: border-box`. Now `width` includes padding and border, so 300px means 300px. It's so useful that most developers apply it to every element using the **universal selector** `*`, which matches everything:

```css
* {
  box-sizing: border-box;
}

.banner {
  width: 100%;
  max-width: 720px;
}
```

Put the `*` rule at the very top of your CSS. In the Preview, shrink and widen the panel: the panel box stretches, but never past its maximum width.
=== task
Fix the sizing on the hiking sign-up panel:

1. A rule for `*` that sets `box-sizing` to `border-box`.
2. A rule for `.panel` with `width` `100%`, `max-width` `480px` and `padding` `24px`.
=== hint
The universal selector is just an asterisk: `* { box-sizing: border-box; }`.
=== starter
<style>
  /* Add the universal box-sizing rule here */

  .panel {
    border: 2px solid #15803d;
    /* Add width, max-width and padding here */
  }
</style>

<div class="panel">
  <h2>Summit Seekers</h2>
  <p>Sunrise hike to Pine Peak, Saturday at 5 am. Bring a headlamp and a warm jacket.</p>
</div>
=== solution
<style>
  * {
    box-sizing: border-box;
  }

  .panel {
    border: 2px solid #15803d;
    width: 100%;
    max-width: 480px;
    padding: 24px;
  }
</style>

<div class="panel">
  <h2>Summit Seekers</h2>
  <p>Sunrise hike to Pine Peak, Saturday at 5 am. Bring a headlamp and a warm jacket.</p>
</div>
=== tests
expr | Every element uses box-sizing: border-box | css("*", "box-sizing") === "border-box"
expr | .panel width is 100% | css(".panel", "width") === "100%"
expr | .panel max-width is 480px | css(".panel", "max-width") === "480px"
expr | .panel padding is 24px | css(".panel", "padding") === "24px"
