---
title: Align Items
kind: theory_practice
---
=== theory
`justify-content` works along the main axis. Its partner, `align-items`, works on the **cross axis**: up and down when the direction is `row`.

| Value | What happens |
|---|---|
| `stretch` | items grow to fill the container's height (default) |
| `flex-start` | items stick to the top |
| `center` | items sit in the vertical middle |
| `flex-end` | items sink to the bottom |
| `baseline` | the text in each item lines up |

```css
.banner {
  display: flex;
  height: 120px;
  align-items: center;
}
```

Vertical centering used to be famously tricky in CSS. With flexbox it's two lines! You only see a difference when the container is taller than its items, which is why the banner here has a fixed height. Check the Preview: the plant icon and the text should line up through the middle.
=== task
1. In the `.banner` rule, add `display: flex` and `align-items: center` (keep `height: 120px`).
2. Write a `.tags` rule with `display: flex` and `align-items: flex-start`.
=== hint
Add the two new declarations below `height: 120px;` inside `.banner { ... }`.
=== starter
<style>
  .banner {
    height: 120px;
    background-color: #dcfce7;
  }

  .tags span {
    padding: 6px 10px;
    margin-right: 6px;
    background-color: #bbf7d0;
  }

  /* Add display and align-items to .banner, then write .tags */
</style>

<div class="banner">
  <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><circle cx='30' cy='30' r='30' fill='%2316a34a'/></svg>" alt="" width="60" height="60">
  <h2>The Fern Corner Plant Shop</h2>
</div>

<div class="tags">
  <span>Easy care</span>
  <span>Pet friendly<br>(cats and dogs)</span>
  <span>Low light</span>
</div>
=== solution
<style>
  .banner {
    height: 120px;
    background-color: #dcfce7;
    display: flex;
    align-items: center;
  }

  .tags span {
    padding: 6px 10px;
    margin-right: 6px;
    background-color: #bbf7d0;
  }

  .tags {
    display: flex;
    align-items: flex-start;
  }
</style>

<div class="banner">
  <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><circle cx='30' cy='30' r='30' fill='%2316a34a'/></svg>" alt="" width="60" height="60">
  <h2>The Fern Corner Plant Shop</h2>
</div>

<div class="tags">
  <span>Easy care</span>
  <span>Pet friendly<br>(cats and dogs)</span>
  <span>Low light</span>
</div>
=== tests
expr | .banner is a flex container | css(".banner", "display") === "flex"
expr | .banner centers its items vertically | css(".banner", "align-items") === "center"
expr | .banner keeps height: 120px | css(".banner", "height") === "120px"
expr | .tags is flex with align-items: flex-start | css(".tags", "display") === "flex" && (css(".tags", "align-items") === "flex-start" || css(".tags", "align-items") === "start")
