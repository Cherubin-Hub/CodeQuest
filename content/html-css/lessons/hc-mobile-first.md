---
title: Mobile First
kind: theory_practice
---
=== theory
Most visitors browse on phones, so many designers start there. **Mobile first** means:

1. Write the base styles for a small screen (usually one simple column).
2. Add `@media (min-width: ...)` queries that switch on extra layout as the screen gets **wider**.

```css
.shelf {
  display: grid;
  grid-template-columns: 1fr;
}

@media (min-width: 768px) {
  .shelf {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

`min-width: 768px` means "768px wide or more", roughly a tablet.

One more piece belongs in the `<head>`: the **viewport meta tag**. Without it, phones pretend to be a wide desktop and shrink the whole page down to tiny text:

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

This lesson uses a full document so you can see where the tag goes.
=== task
1. In the `head`, below the `meta charset` tag, add `<meta name="viewport" content="width=device-width, initial-scale=1">`.
2. Keep the base `.menu` rule (one column). After it, add `@media (min-width: 768px)` containing a `.menu` rule with `grid-template-columns: repeat(2, 1fr);`.
=== hint
The media query goes inside the `<style>` block, after the `.menu` rule: `@media (min-width: 768px) { .menu { ... } }`.
=== starter
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <!-- Step 1: add the viewport meta tag here -->
  <title>Rise &amp; Shine Bakery</title>
  <style>
    .menu {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
    }

    .item {
      background-color: #fef3c7;
      padding: 12px;
    }

    /* Step 2: two columns from 768px and up */
  </style>
</head>
<body>
  <h1>Rise &amp; Shine Bakery</h1>
  <div class="menu">
    <div class="item">Cinnamon swirl</div>
    <div class="item">Seeded rye loaf</div>
    <div class="item">Blueberry scone</div>
    <div class="item">Almond croissant</div>
  </div>
</body>
</html>
=== solution
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Rise &amp; Shine Bakery</title>
  <style>
    .menu {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
    }

    .item {
      background-color: #fef3c7;
      padding: 12px;
    }

    @media (min-width: 768px) {
      .menu {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  </style>
</head>
<body>
  <h1>Rise &amp; Shine Bakery</h1>
  <div class="menu">
    <div class="item">Cinnamon swirl</div>
    <div class="item">Seeded rye loaf</div>
    <div class="item">Blueberry scone</div>
    <div class="item">Almond croissant</div>
  </div>
</body>
</html>
=== tests
expr | The head has a viewport meta tag | !!$("head meta[name=viewport]")
expr | The viewport uses width=device-width and initial-scale=1 | /width=device-width/.test(attr("meta[name=viewport]", "content") || "") && /initial-scale=1/.test(attr("meta[name=viewport]", "content") || "")
expr | The base .menu is still one column | css(".menu", "grid-template-columns") === "1fr"
expr | From 768px up, .menu has two columns | css(".menu", "grid-template-columns", "min-width: 768px") === "repeat(2, 1fr)"
