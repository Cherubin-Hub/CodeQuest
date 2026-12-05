---
title: Filtering, Sorting and Pages
kind: theory_practice
---
=== theory
A list route gets more useful when clients can shape the results with the **query string**. Each option is just one more step on the array:

```js
app.get("/exhibits", (req, res) => {
  let results = exhibits;
  if (req.query.room) {
    results = results.filter((e) => e.room === req.query.room);
  }
  if (req.query.sort === "year") {
    results = results.toSorted((a, b) => a.year - b.year);
  }
  const limit = Number(req.query.limit) || 5;
  const page = Number(req.query.page) || 1;
  const start = (page - 1) * limit;
  res.json({ total: results.length, page, items: results.slice(start, start + limit) });
});
```

- **Filter** first, so the other steps work on fewer items.
- **Sort** with `toSorted()`, which returns a new array and leaves the original order alone.
- **Paginate** last with `slice()`. Page 2 with a limit of 5 starts at index 5.

Query values are always strings, so convert numbers with `Number()` and fall back to a default with `||`. Returning `total` lets a client work out how many pages exist.
=== task
Build `GET /acts` for the music festival line-up:

1. `?stage=` keeps only acts whose `stage` equals the value (no `stage` means all acts).
2. `?sort=name` sorts the results by `name` alphabetically (use `a.name.localeCompare(b.name)`); otherwise keep the original order.
3. `?limit=` (default `3`) and `?page=` (default `1`) pick one page of results.
4. Respond with JSON `{ "total": <count after filtering>, "page": <page number>, "acts": [ ...this page... ] }`.
=== hint
Filter, then sort, then compute `start = (page - 1) * limit` and `results.slice(start, start + limit)`.
=== starter
import express from "express";

const app = express();

const acts = [
  { name: "Velvet Static", stage: "Main" },
  { name: "Copper Owls", stage: "Forest" },
  { name: "Neon Harbor", stage: "Main" },
  { name: "Bramble & Bell", stage: "Forest" },
  { name: "Atlas Drift", stage: "Main" },
  { name: "Quiet Comets", stage: "Tent" },
];

app.get("/acts", (req, res) => {
  // Filter by stage, sort by name, then return one page
  res.json(acts);
});

app.listen(3000, () => {
  console.log("Festival API on port 3000");
});
=== solution
import express from "express";

const app = express();

const acts = [
  { name: "Velvet Static", stage: "Main" },
  { name: "Copper Owls", stage: "Forest" },
  { name: "Neon Harbor", stage: "Main" },
  { name: "Bramble & Bell", stage: "Forest" },
  { name: "Atlas Drift", stage: "Main" },
  { name: "Quiet Comets", stage: "Tent" },
];

app.get("/acts", (req, res) => {
  let results = acts;
  if (req.query.stage) {
    results = results.filter((a) => a.stage === req.query.stage);
  }
  if (req.query.sort === "name") {
    results = results.toSorted((a, b) => a.name.localeCompare(b.name));
  }
  const limit = Number(req.query.limit) || 3;
  const page = Number(req.query.page) || 1;
  const start = (page - 1) * limit;
  res.json({ total: results.length, page, acts: results.slice(start, start + limit) });
});

app.listen(3000, () => {
  console.log("Festival API on port 3000");
});
=== tests
expr | GET /acts returns total 6, page 1 and the first 3 acts | (async () => { const d = (await $req("GET", "/acts")).json(); return d.total === 6 && d.page === 1 && d.acts.length === 3 && d.acts[0].name === "Velvet Static"; })()
expr | ?stage=Main keeps only the 3 Main stage acts | (async () => { const d = (await $req("GET", "/acts?stage=Main")).json(); return d.total === 3 && d.acts.every((a) => a.stage === "Main"); })()
expr | ?sort=name puts Atlas Drift first | (await $req("GET", "/acts?sort=name")).json().acts[0].name === "Atlas Drift"
expr | ?limit=2&page=2 returns the 3rd and 4th acts | (async () => { const d = (await $req("GET", "/acts?limit=2&page=2")).json(); return d.page === 2 && d.acts.length === 2 && d.acts[0].name === "Neon Harbor" && d.acts[1].name === "Bramble & Bell"; })()
expr | All options combine | (async () => { const d = (await $req("GET", "/acts?stage=Main&sort=name&limit=1&page=2")).json(); return d.total === 3 && d.acts.length === 1 && d.acts[0].name === "Neon Harbor"; })()
