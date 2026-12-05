---
title: Building a Table
kind: theory_practice
---
=== theory
Some information naturally fits a grid: opening hours, scores, timetables. HTML has a **table** for exactly this kind of data.

A table is built row by row:

- `<table>` wraps the whole grid.
- `<tr>` is a **t**able **r**ow.
- `<td>` is a **t**able **d**ata cell inside a row.

```html
<table>
  <tr>
    <td>Saturday</td>
    <td>Lemon tart</td>
  </tr>
  <tr>
    <td>Sunday</td>
    <td>Apple strudel</td>
  </tr>
</table>
```

Every row should have the same number of cells, so the columns line up. The browser works out the columns for you: the first `td` of each row lands in column one, the second in column two, and so on.

Tables are for **data**, not for arranging a page's layout. Later you will learn CSS tools that do layout much better. In the Preview, the table has no borders yet, but you can still see the cells sitting in neat columns.
=== task
Finish the bakery's weekly specials table so it has **3 rows** in total, each with **2 `td` cells**:

1. `Monday` and `Cinnamon roll` (already there)
2. `Wednesday` and `Blueberry muffin`
3. `Friday` and `Chocolate croissant`
=== hint
Copy the existing `<tr>...</tr>` block twice and change the text inside each `<td>`.
=== starter
<h2>Weekly Specials</h2>
<table>
  <tr>
    <td>Monday</td>
    <td>Cinnamon roll</td>
  </tr>
  <!-- Add two more rows here -->
</table>
=== solution
<h2>Weekly Specials</h2>
<table>
  <tr>
    <td>Monday</td>
    <td>Cinnamon roll</td>
  </tr>
  <tr>
    <td>Wednesday</td>
    <td>Blueberry muffin</td>
  </tr>
  <tr>
    <td>Friday</td>
    <td>Chocolate croissant</td>
  </tr>
</table>
=== tests
expr | The table has 3 rows | count("table tr") === 3
expr | Every row has 2 cells | count("table tr") > 0 && $$("table tr").every(r => r.querySelectorAll("td").length === 2)
expr | The second row is Wednesday / Blueberry muffin | text("tr:nth-child(2) td:first-child") === "Wednesday" && text("tr:nth-child(2) td:last-child") === "Blueberry muffin"
expr | The third row is Friday / Chocolate croissant | text("tr:nth-child(3) td:first-child") === "Friday" && text("tr:nth-child(3) td:last-child") === "Chocolate croissant"
