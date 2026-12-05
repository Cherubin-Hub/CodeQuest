---
title: Deleting Resources
kind: theory_practice
---
=== theory
The "D" in CRUD is `DELETE /collection/:id`. To remove an item from an array, find its **position** with `findIndex()` (it returns `-1` when nothing matches), then cut it out with `splice()`:

```js
app.delete("/tickets/:id", (req, res) => {
  const index = tickets.findIndex((t) => t.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: "Ticket not found" });
  }
  tickets.splice(index, 1);
  res.sendStatus(204);
});
```

After a successful delete there is nothing useful left to send, so the usual answer is **204 No Content**: "done, and the body is empty on purpose". `res.sendStatus(204)` sets the status and ends the response in one call.

| Situation | Status |
|---|---|
| deleted | 204 |
| no such id | 404 + JSON error |

Clients that get a 204 know the item is gone and can remove it from their own screen.
=== task
The library API lists its books. Add `DELETE /books/:id`:

1. If no book has that id, respond with status `404` and `{ "error": "Book not found" }`.
2. Otherwise remove the book from the `books` array and respond with status `204` using `res.sendStatus(204)`.
=== hint
`const index = books.findIndex((b) => b.id === Number(req.params.id));` then `books.splice(index, 1);`.
=== starter
import express from "express";

const app = express();

const books = [
  { id: 1, title: "The Salt Road", author: "Ines Varga" },
  { id: 2, title: "Winter Orchard", author: "Tomas Reed" },
  { id: 3, title: "Clockwork Tides", author: "Ama Owusu" },
];

app.get("/books", (req, res) => {
  res.json(books);
});

// Add DELETE /books/:id here

app.listen(3000, () => {
  console.log("Library API on port 3000");
});
=== solution
import express from "express";

const app = express();

const books = [
  { id: 1, title: "The Salt Road", author: "Ines Varga" },
  { id: 2, title: "Winter Orchard", author: "Tomas Reed" },
  { id: 3, title: "Clockwork Tides", author: "Ama Owusu" },
];

app.get("/books", (req, res) => {
  res.json(books);
});

app.delete("/books/:id", (req, res) => {
  const index = books.findIndex((b) => b.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: "Book not found" });
  }
  books.splice(index, 1);
  res.sendStatus(204);
});

app.listen(3000, () => {
  console.log("Library API on port 3000");
});
=== tests
expr | DELETE /books/2 answers 204 | (await $req("DELETE", "/books/2")).status === 204
expr | Book 2 is gone from GET /books | (async () => { const list = (await $req("GET", "/books")).json(); return list.length === 2 && !list.some((b) => b.id === 2); })()
expr | Deleting a missing book answers 404 with the error | (async () => { const r = await $req("DELETE", "/books/2"); return r.status === 404 && r.json().error === "Book not found"; })()
code | You used res.sendStatus(204) | /sendStatus\(\s*204\s*\)/
