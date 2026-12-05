---
title: Calling an API with fetch
kind: theory_practice
---
=== theory
Servers are not only called by browsers: scripts, other servers and tests call them too. Modern Node has **`fetch` built in**, the same function browsers have, so there is nothing to install.

`fetch(url, options)` returns a promise of a response. Read the body with `await res.json()` (or `res.text()`), and check `res.status`. To send JSON, set the method, a `content-type` header and a string body:

```js
const res = await fetch("http://localhost:3000/orders", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ cake: "lemon" }),
});
console.log(res.status);
console.log(await res.json());
```

A handy way to try your own API is to call it from the `listen` callback, which runs once the server is ready to take requests. Make the callback `async` so you can use `await` inside it.

In CodeQuest there is no internet, so `fetch` can only reach servers your program started on `localhost`.
=== task
The space station API has `GET /crew` and `POST /crew`. In the `listen` callback (make it `async`), use `fetch` to:

1. `GET http://localhost:3000/crew` and print `Crew on board: <number of crew members>`.
2. `POST http://localhost:3000/crew` with the JSON body `{ "name": "Ravi" }` (set the `content-type` header to `application/json`) and print `Added: <name> (<status>)` using the response's `name` and status.
3. Fetch `/crew` again and print `Crew on board: <count>`.

Expected output after the first log line:
```
Crew on board: 2
Added: Ravi (201)
Crew on board: 3
```
=== hint
`const crew = await (await fetch("http://localhost:3000/crew")).json();` gives you the array.
=== starter
import express from "express";

const app = express();
app.use(express.json());

const crew = [{ name: "Juno" }, { name: "Okafor" }];

app.get("/crew", (req, res) => {
  res.json(crew);
});

app.post("/crew", (req, res) => {
  const member = { name: req.body.name };
  crew.push(member);
  res.status(201).json(member);
});

app.listen(3000, () => {
  console.log("Station API on port 3000");
  // Use fetch to call your own API here
});
=== solution
import express from "express";

const app = express();
app.use(express.json());

const crew = [{ name: "Juno" }, { name: "Okafor" }];

app.get("/crew", (req, res) => {
  res.json(crew);
});

app.post("/crew", (req, res) => {
  const member = { name: req.body.name };
  crew.push(member);
  res.status(201).json(member);
});

const BASE = "http://localhost:3000";

async function countCrew() {
  const res = await fetch(`${BASE}/crew`);
  const list = await res.json();
  console.log(`Crew on board: ${list.length}`);
}

app.listen(3000, async () => {
  console.log("Station API on port 3000");
  await countCrew();
  const res = await fetch(`${BASE}/crew`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "Ravi" }),
  });
  const added = await res.json();
  console.log(`Added: ${added.name} (${res.status})`);
  await countCrew();
});
=== tests
output | The program prints the three results in order | Station API on port 3000\nCrew on board: 2\nAdded: Ravi (201)\nCrew on board: 3
code | You used fetch | /fetch\(/
code | You sent a JSON content-type header | /content-type["']?\s*:\s*["']application\/json/i
