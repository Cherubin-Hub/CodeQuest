---
title: Growing and Shrinking
kind: theory_practice
---
=== theory
Flex items can also decide **how much space they take**. Three properties control it:

- `flex-grow`: how much of the leftover space an item takes (0 means none).
- `flex-shrink`: whether it may get smaller when space runs out (0 means never).
- `flex-basis`: its starting size before growing or shrinking.

The `flex` shorthand sets all three at once: `flex: grow shrink basis`. Two patterns cover most layouts:

```css
.sidebar {
  flex: 0 0 200px;  /* always exactly 200px */
}

.content {
  flex: 1;          /* take all the remaining space */
}
```

This is the classic **sidebar + content** layout. In the Preview, resize the panel: the sidebar keeps its width while the content stretches and squeezes.
=== task
1. Write a `.layout` rule with `display: flex` and `gap: 24px`.
2. In the existing `.sidebar` rule, add `flex: 0 0 200px`.
3. Write a `.content` rule with `flex: 1`.
=== hint
Use the `flex` shorthand exactly as written: three values for the sidebar, one for the content.
=== starter
<style>
  .sidebar {
    background-color: #f1f5f9;
    padding: 12px;
  }

  /* Write the .layout rule, add flex to .sidebar, and write .content */
</style>

<div class="layout">
  <nav class="sidebar">
    <h3>Trails</h3>
    <ul>
      <li><a href="#ridge">Ridge Loop</a></li>
      <li><a href="#falls">Falls Path</a></li>
    </ul>
  </nav>
  <main class="content">
    <h2 id="ridge">Ridge Loop</h2>
    <p>A 9 km climb with wide views over the valley. Start early to catch the sunrise from the top.</p>
  </main>
</div>
=== solution
<style>
  .sidebar {
    background-color: #f1f5f9;
    padding: 12px;
    flex: 0 0 200px;
  }

  .layout {
    display: flex;
    gap: 24px;
  }

  .content {
    flex: 1;
  }
</style>

<div class="layout">
  <nav class="sidebar">
    <h3>Trails</h3>
    <ul>
      <li><a href="#ridge">Ridge Loop</a></li>
      <li><a href="#falls">Falls Path</a></li>
    </ul>
  </nav>
  <main class="content">
    <h2 id="ridge">Ridge Loop</h2>
    <p>A 9 km climb with wide views over the valley. Start early to catch the sunrise from the top.</p>
  </main>
</div>
=== tests
expr | .layout is a flex container | css(".layout", "display") === "flex"
expr | .layout has gap: 24px | css(".layout", "gap") === "24px"
expr | .sidebar uses flex: 0 0 200px | css(".sidebar", "flex") === "0 0 200px"
expr | .content uses flex: 1 | css(".content", "flex") === "1"
