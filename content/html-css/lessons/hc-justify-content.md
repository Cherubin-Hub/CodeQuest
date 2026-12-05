---
title: Justify Content
kind: theory_practice
---
=== theory
Once a container is flex, `justify-content` decides how items are spread out along the **main axis** (left to right in a row).

| Value | What happens |
|---|---|
| `flex-start` | items bunch up at the start (default) |
| `center` | items gather in the middle |
| `flex-end` | items bunch up at the end |
| `space-between` | first and last touch the edges, equal gaps between |
| `space-around` | equal space around each item |
| `space-evenly` | perfectly equal gaps everywhere |

```css
.toolbar {
  display: flex;
  justify-content: space-between;
}
```

`justify-content` only does something when there is spare room in the container. Try the different values on the scoreboard and watch the Preview: the team names slide around.
=== task
1. In the existing `.scoreboard` rule, add `display: flex` and `justify-content: space-between`.
2. Write a new `.actions` rule with `display: flex` and `justify-content: flex-end`.
=== hint
Both rules need `display: flex` first, or `justify-content` has nothing to work on.
=== starter
<style>
  .scoreboard {
    padding: 12px;
    background-color: #ecfccb;
  }

  /* Make .scoreboard spread out and push .actions to the right */
</style>

<h2>Riverside Rovers vs. Hilltop Hawks</h2>
<div class="scoreboard">
  <span>Rovers 3</span>
  <span>Half time</span>
  <span>Hawks 2</span>
</div>

<div class="actions">
  <a href="https://example.com/highlights">Highlights</a>
  <a href="https://example.com/tickets">Tickets</a>
</div>
=== solution
<style>
  .scoreboard {
    padding: 12px;
    background-color: #ecfccb;
    display: flex;
    justify-content: space-between;
  }

  .actions {
    display: flex;
    justify-content: flex-end;
  }
</style>

<h2>Riverside Rovers vs. Hilltop Hawks</h2>
<div class="scoreboard">
  <span>Rovers 3</span>
  <span>Half time</span>
  <span>Hawks 2</span>
</div>

<div class="actions">
  <a href="https://example.com/highlights">Highlights</a>
  <a href="https://example.com/tickets">Tickets</a>
</div>
=== tests
expr | .scoreboard is a flex container | css(".scoreboard", "display") === "flex"
expr | .scoreboard uses space-between | css(".scoreboard", "justify-content") === "space-between"
expr | .actions is a flex container | css(".actions", "display") === "flex"
expr | .actions pushes its links to the end | css(".actions", "justify-content") === "flex-end" || css(".actions", "justify-content") === "end"
