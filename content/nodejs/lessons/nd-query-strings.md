---
title: Query Strings
kind: theory_practice
---
=== theory
Route parameters pick **one** thing; query strings **tune** a request: filter, sort, search. Express parses the part after `?` into `req.query` for you:

```js
// GET /books?author=Okafor&max=3
app.get("/books", (req, res) => {
  req.query.author;  // "Okafor"
  req.query.max;     // "3" (a string!)
  req.query.year;    // undefined (not sent)
});
```

Two things to remember:

1. Every value is a **string**, so convert numbers with `Number()`.
2. Any key can be missing, so give it a sensible default or skip that filter.

A common pattern is to start with the full list and narrow it down one filter at a time:

```js
let results = books;
if (req.query.author) {
  results = results.filter((b) => b.author === req.query.author);
}
if (req.query.max) {
  results = results.slice(0, Number(req.query.max));
}
res.json(results);
```

With no query at all, the client simply gets everything.
=== task
In `index.js`, make `GET /trails` (port `3000`) support two optional filters and reply with the matching trails as JSON:

- `difficulty`: keep only trails with that exact difficulty, e.g. `/trails?difficulty=easy`
- `maxKm`: keep only trails with `km` less than or equal to that number, e.g. `/trails?maxKm=8`

Both can be used together. With no query, return all trails.
=== hint
Start with `let results = trails;` and add one `if` per filter. Compare `t.km <= Number(req.query.maxKm)`.
=== starter
import express from "express";

const app = express();

const trails = [
  { name: "Fern Gully Loop", km: 4, difficulty: "easy" },
  { name: "Cedar Ridge", km: 12, difficulty: "hard" },
  { name: "Lakeshore Path", km: 7, difficulty: "easy" },
  { name: "Falcon Climb", km: 9, difficulty: "hard" },
  { name: "Meadow Wander", km: 6, difficulty: "moderate" },
];

app.get("/trails", (req, res) => {
  // Filter by req.query.difficulty and req.query.maxKm
  res.json(trails);
});

app.listen(3000, () => {
  console.log("Trail finder on port 3000");
});
=== solution
import express from "express";

const app = express();

const trails = [
  { name: "Fern Gully Loop", km: 4, difficulty: "easy" },
  { name: "Cedar Ridge", km: 12, difficulty: "hard" },
  { name: "Lakeshore Path", km: 7, difficulty: "easy" },
  { name: "Falcon Climb", km: 9, difficulty: "hard" },
  { name: "Meadow Wander", km: 6, difficulty: "moderate" },
];

app.get("/trails", (req, res) => {
  const { difficulty, maxKm } = req.query;
  let results = trails;
  if (difficulty) {
    results = results.filter((t) => t.difficulty === difficulty);
  }
  if (maxKm) {
    results = results.filter((t) => t.km <= Number(maxKm));
  }
  res.json(results);
});

app.listen(3000, () => {
  console.log("Trail finder on port 3000");
});
=== tests
expr | With no query, all 5 trails come back | (await $req("GET", "/trails")).json().length === 5
expr | ?difficulty=easy keeps the 2 easy trails | (async () => { const list = (await $req("GET", "/trails?difficulty=easy")).json(); return list.length === 2 && list.every((t) => t.difficulty === "easy"); })()
expr | ?maxKm=8 keeps trails of 8 km or less | (async () => { const list = (await $req("GET", "/trails?maxKm=8")).json(); return list.length === 3 && list.every((t) => t.km <= 8); })()
expr | Both filters work together | (async () => { const list = (await $req("GET", "/trails?difficulty=easy&maxKm=5")).json(); return list.length === 1 && list[0].name === "Fern Gully Loop"; })()
code | You read req.query | /req\.query/
