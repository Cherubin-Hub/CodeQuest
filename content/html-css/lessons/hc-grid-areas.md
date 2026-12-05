---
title: Grid Template Areas
kind: theory_practice
---
=== theory
For whole page layouts, Grid lets you literally **draw the layout with words**. First name each item's area with `grid-area`, then arrange the names in `grid-template-areas`, one quoted string per row:

```css
.page {
  display: grid;
  grid-template-columns: 180px 1fr;
  grid-template-areas:
    "top  top"
    "menu body";
}

.title { grid-area: top; }
.links { grid-area: menu; }
.story { grid-area: body; }
```

Each string is a row and each word is a column. Repeating a name (`"top top"`) makes that area span both columns. Every row must have the same number of words. In the Preview, the museum page should show a full-width header, a sidebar next to the main content, and a full-width footer.
=== task
1. Write a `.page` rule with `display: grid`, `grid-template-columns: 200px 1fr` and `grid-template-areas: "header header" "sidebar content" "footer footer"`.
2. Give each element its area with `grid-area`: `header` gets `header`, `aside` gets `sidebar`, `main` gets `content`, and `footer` gets `footer`.
=== hint
Write the four area rules with the type selectors `header`, `aside`, `main` and `footer`, for example `aside { grid-area: sidebar; }`.
=== starter
<style>
  .page > * {
    padding: 12px;
    background-color: #f5f5f4;
  }

  /* Write the .page rule and the four grid-area rules here */
</style>

<div class="page">
  <header>The Glass Whale Museum</header>
  <aside>Floor plan<br>Opening hours<br>Tickets</aside>
  <main>This month: a 20-meter whale skeleton made entirely of recycled glass bottles.</main>
  <footer>Open Tuesday to Sunday</footer>
</div>
=== solution
<style>
  .page > * {
    padding: 12px;
    background-color: #f5f5f4;
  }

  .page {
    display: grid;
    grid-template-columns: 200px 1fr;
    grid-template-areas:
      "header header"
      "sidebar content"
      "footer footer";
  }

  header {
    grid-area: header;
  }

  aside {
    grid-area: sidebar;
  }

  main {
    grid-area: content;
  }

  footer {
    grid-area: footer;
  }
</style>

<div class="page">
  <header>The Glass Whale Museum</header>
  <aside>Floor plan<br>Opening hours<br>Tickets</aside>
  <main>This month: a 20-meter whale skeleton made entirely of recycled glass bottles.</main>
  <footer>Open Tuesday to Sunday</footer>
</div>
=== tests
expr | .page is a grid with columns 200px 1fr | css(".page", "display") === "grid" && css(".page", "grid-template-columns") === "200px 1fr"
expr | .page has the three rows of areas | (css(".page", "grid-template-areas") || "").replace(/'/g, '"') === '"header header" "sidebar content" "footer footer"'
expr | header and footer use their areas | css("header", "grid-area") === "header" && css("footer", "grid-area") === "footer"
expr | aside is the sidebar and main is the content | css("aside", "grid-area") === "sidebar" && css("main", "grid-area") === "content"
