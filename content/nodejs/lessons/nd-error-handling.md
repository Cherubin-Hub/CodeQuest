---
title: Error-Handling Middleware
kind: theory_practice
---
=== theory
Things go wrong: a record is missing, a sensor stops answering. Instead of handling every failure inside every route, Express lets you **throw** and catch it all in one place.

Error-handling middleware is recognised by having **four** parameters, `(err, req, res, next)`, even if you don't use `next`. Register it **last**:

```js
app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  res.status(status).json({ error: err.message });
});
```

Anything thrown in a route lands there. Attach a `status` to the error to choose the response code:

```js
const err = new Error("Ticket not found");
err.status = 404;
throw err;
```

Since Express 5, `async` handlers are covered too: if an awaited promise rejects, the error goes to your handler automatically.

For server bugs (status 500), don't show the raw message to visitors: log it with `console.error` and send something generic instead.

Finally, a plain middleware placed after all routes catches requests that matched nothing, so you can replace the default `Cannot GET` page with JSON:

```js
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});
```
=== task
The aquarium server in `index.js` already throws errors. Add the two missing pieces at the end (before `app.listen`):

1. A 404 catch-all that replies `404` with `{ "error": "Route not found" }`.
2. An error handler `(err, req, res, next)`:
   - if `err.status` is set, reply with that status and `{ "error": err.message }`
   - otherwise reply `500` with `{ "error": "Something went wrong" }` and print the real message with `console.error(err.message)`
=== hint
Use `const status = err.status ?? 500;`, then pick the message with `status === 500 ? "Something went wrong" : err.message`.
=== starter
import express from "express";

const app = express();

const tanks = [
  { id: 1, name: "Coral Reef", tempC: 24, sensorOnline: true },
  { id: 2, name: "Kelp Forest", tempC: 13, sensorOnline: true },
  { id: 3, name: "Jelly Lagoon", tempC: 18, sensorOnline: false },
];

async function readSensor(tank) {
  if (!tank.sensorOnline) {
    throw new Error("Sensor offline");
  }
  return { tank: tank.name, tempC: tank.tempC };
}

function findTank(id) {
  const tank = tanks.find((t) => t.id === Number(id));
  if (!tank) {
    const err = new Error("Tank not found");
    err.status = 404;
    throw err;
  }
  return tank;
}

app.get("/tanks/:id", (req, res) => {
  res.json(findTank(req.params.id));
});

app.get("/tanks/:id/temperature", async (req, res) => {
  const reading = await readSensor(findTank(req.params.id));
  res.json(reading);
});

// Add the 404 catch-all and the error handler here

app.listen(3000, () => {
  console.log("Aquarium monitor on port 3000");
});
=== solution
import express from "express";

const app = express();

const tanks = [
  { id: 1, name: "Coral Reef", tempC: 24, sensorOnline: true },
  { id: 2, name: "Kelp Forest", tempC: 13, sensorOnline: true },
  { id: 3, name: "Jelly Lagoon", tempC: 18, sensorOnline: false },
];

async function readSensor(tank) {
  if (!tank.sensorOnline) {
    throw new Error("Sensor offline");
  }
  return { tank: tank.name, tempC: tank.tempC };
}

function findTank(id) {
  const tank = tanks.find((t) => t.id === Number(id));
  if (!tank) {
    const err = new Error("Tank not found");
    err.status = 404;
    throw err;
  }
  return tank;
}

app.get("/tanks/:id", (req, res) => {
  res.json(findTank(req.params.id));
});

app.get("/tanks/:id/temperature", async (req, res) => {
  const reading = await readSensor(findTank(req.params.id));
  res.json(reading);
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  if (status === 500) {
    console.error(err.message);
  }
  res.status(status).json({ error: status === 500 ? "Something went wrong" : err.message });
});

app.listen(3000, () => {
  console.log("Aquarium monitor on port 3000");
});
=== tests
expr | An unknown tank is a 404 JSON error | (async () => { const r = await $req("GET", "/tanks/9"); return r.status === 404 && r.json().error === "Tank not found"; })()
expr | A failing sensor is a 500 with a safe message | (async () => { const r = await $req("GET", "/tanks/3/temperature"); return r.status === 500 && r.json().error === "Something went wrong" && $logs().includes("Sensor offline"); })()
expr | Unknown routes get a JSON 404 | (async () => { const r = await $req("GET", "/gift-shop"); return r.status === 404 && r.json().error === "Route not found"; })()
expr | Working routes still answer | (await $req("GET", "/tanks/1/temperature")).json().tempC === 24
code | You wrote a 4-argument error handler | /\(\s*err\s*,\s*req\s*,\s*res\s*,\s*next\s*\)/
