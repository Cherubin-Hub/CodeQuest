---
title: Recap: CSS Grid
kind: mastery
---
=== theory
Grid in a nutshell:

- `display: grid` + `grid-template-columns` sets up the columns (`px`, `fr`, `repeat(3, 1fr)`).
- `gap` adds space between cells.
- `grid-column: span 2` or `1 / -1` makes an item wider.
- `grid-template-areas` + `grid-area` draws a layout with names.

A grid item can be a grid itself. Let's build a weather dashboard with a grid inside a grid.
=== task
1. `.dashboard`: `display: grid`, `grid-template-columns: 1fr 2fr`, `grid-template-areas: "title title" "today week"` and `gap: 16px`.
2. `.title` gets `grid-area: title`, `.today` gets `grid-area: today`, `.week` gets `grid-area: week`.
3. `.days`: `display: grid`, `grid-template-columns: repeat(5, 1fr)` and `gap: 8px`.
=== hint
`.days` sits inside `.week`, so it is a second, smaller grid inside the big one.
=== starter
<style>
  .today,
  .week {
    padding: 12px;
    background-color: #e0f2fe;
    border-radius: 12px;
  }

  /* Build the dashboard grid here */
</style>

<div class="dashboard">
  <h1 class="title">Cloudberry Weather</h1>
  <section class="today">
    <h2>Today</h2>
    <p>Light rain, 14°C</p>
  </section>
  <section class="week">
    <h2>This week</h2>
    <div class="days">
      <span>Mon 15°</span>
      <span>Tue 17°</span>
      <span>Wed 12°</span>
      <span>Thu 13°</span>
      <span>Fri 18°</span>
    </div>
  </section>
</div>
=== solution
<style>
  .today,
  .week {
    padding: 12px;
    background-color: #e0f2fe;
    border-radius: 12px;
  }

  .dashboard {
    display: grid;
    grid-template-columns: 1fr 2fr;
    grid-template-areas:
      "title title"
      "today week";
    gap: 16px;
  }

  .title {
    grid-area: title;
  }

  .today {
    grid-area: today;
  }

  .week {
    grid-area: week;
  }

  .days {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 8px;
  }
</style>

<div class="dashboard">
  <h1 class="title">Cloudberry Weather</h1>
  <section class="today">
    <h2>Today</h2>
    <p>Light rain, 14°C</p>
  </section>
  <section class="week">
    <h2>This week</h2>
    <div class="days">
      <span>Mon 15°</span>
      <span>Tue 17°</span>
      <span>Wed 12°</span>
      <span>Thu 13°</span>
      <span>Fri 18°</span>
    </div>
  </section>
</div>
=== tests
expr | .dashboard is a grid with columns 1fr 2fr and gap 16px | css(".dashboard", "display") === "grid" && css(".dashboard", "grid-template-columns") === "1fr 2fr" && css(".dashboard", "gap") === "16px"
expr | .dashboard has the areas "title title" "today week" | (css(".dashboard", "grid-template-areas") || "").replace(/'/g, '"') === '"title title" "today week"'
expr | .title, .today and .week use their grid areas | css(".title", "grid-area") === "title" && css(".today", "grid-area") === "today" && css(".week", "grid-area") === "week"
expr | .days is a grid of five equal columns | css(".days", "display") === "grid" && (css(".days", "grid-template-columns") === "repeat(5, 1fr)" || css(".days", "grid-template-columns") === "1fr 1fr 1fr 1fr 1fr")
expr | .days has gap: 8px | css(".days", "gap") === "8px"
