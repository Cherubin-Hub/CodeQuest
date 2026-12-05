---
title: Table Headers and Captions
kind: theory_practice
---
=== theory
A grid of plain cells works, but readers (and screen readers) need to know what each column *means*. HTML gives tables a few extra pieces:

- `<caption>` is the table's title. It goes right after the opening `<table>` tag.
- `<thead>` holds the header row, and `<tbody>` holds the data rows.
- `<th>` is a **header cell**. Use it instead of `td` for labels. Add `scope="col"` when it labels a column (or `scope="row"` for a row).

```html
<table>
  <caption>Club Ranking</caption>
  <thead>
    <tr>
      <th scope="col">Player</th>
      <th scope="col">Points</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Rosa</td>
      <td>42</td>
    </tr>
  </tbody>
</table>
```

In the Preview, header cells appear bold and centered, and the caption sits above the table. A screen reader can now announce "Points, 42" instead of just "42".
=== task
Improve the hiking club's table:

1. Add a `caption` that says `Weekend Trails` as the first thing inside the `table`.
2. Wrap the first row in a `thead` and turn its three cells (`Trail`, `Distance`, `Difficulty`) into `th` cells, each with `scope="col"`.
3. Wrap the other two rows in a `tbody`.
=== hint
Change `<td>Trail</td>` to `<th scope="col">Trail</th>`, and put `<thead>...</thead>` around that row and `<tbody>...</tbody>` around the rest.
=== starter
<table>
  <!-- Add a caption, a thead with th cells, and a tbody -->
  <tr>
    <td>Trail</td>
    <td>Distance</td>
    <td>Difficulty</td>
  </tr>
  <tr>
    <td>Fern Gully Loop</td>
    <td>5 km</td>
    <td>Easy</td>
  </tr>
  <tr>
    <td>Eagle Ridge</td>
    <td>12 km</td>
    <td>Hard</td>
  </tr>
</table>
=== solution
<table>
  <caption>Weekend Trails</caption>
  <thead>
    <tr>
      <th scope="col">Trail</th>
      <th scope="col">Distance</th>
      <th scope="col">Difficulty</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Fern Gully Loop</td>
      <td>5 km</td>
      <td>Easy</td>
    </tr>
    <tr>
      <td>Eagle Ridge</td>
      <td>12 km</td>
      <td>Hard</td>
    </tr>
  </tbody>
</table>
=== tests
expr | The table has the caption Weekend Trails | text("table > caption") === "Weekend Trails"
expr | The thead has 3 th cells with scope="col" | count("thead th") === 3 && $$("thead th").every(th => th.getAttribute("scope") === "col")
expr | The headers are Trail, Distance and Difficulty | text("thead th:nth-child(1)") === "Trail" && text("thead th:nth-child(2)") === "Distance" && text("thead th:nth-child(3)") === "Difficulty"
expr | The tbody holds the 2 trail rows | count("tbody tr") === 2 && count("tbody th") === 0 && text("tbody tr:first-child td:first-child") === "Fern Gully Loop"
