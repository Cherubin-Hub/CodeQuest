---
title: Mastery Challenge
kind: mastery
---
=== theory
The Willow Lane community garden is handing out plots, and the sign-up server needs a proper middleware pipeline: a logger, a key check, validation, and tidy JSON errors. Everything from this chapter, in one app. Think carefully about the **order** you register things in.
=== task
Build the garden server in `index.js` (port `3000`). Every reply is JSON unless stated.

1. A `logger` middleware for all requests that prints `<METHOD> <path>`, e.g. `GET /plots`.
2. JSON body parsing with `express.json()`.
3. `GET /plots` → all plots.
4. `GET /plots/:id` → that plot, or throw an error with status `404` and message `Plot not found`.
5. `POST /plots` is protected by a route-level `requireKey` middleware: the header `x-garden-key` must equal `sunflower`, otherwise reply `401` with `{ "error": "Missing or wrong key" }`. Then validate the body: `gardener` and `crop` must both be non-empty strings, otherwise `400` with `{ "error": "gardener and crop are required" }`. Valid plots get `id` = `plots.length + 1` and a `201` reply with `{ id, gardener, crop }`.
6. A 404 catch-all: `{ "error": "Route not found" }`.
7. An error handler: use `err.status` and `err.message` when there's a status, otherwise `500` with `{ "error": "Something went wrong" }`.
=== hint
Order: logger, `express.json()`, routes, 404 catch-all, error handler. The route is `app.post("/plots", requireKey, (req, res) => { ... })`.
=== starter
import express from "express";

const app = express();

const plots = [
  { id: 1, gardener: "Priya", crop: "Tomatoes" },
  { id: 2, gardener: "Owen", crop: "Pumpkins" },
];

// Build the middleware pipeline and routes

app.listen(3000, () => {
  console.log("Garden sign-ups on port 3000");
});
=== solution
import express from "express";

const app = express();

const plots = [
  { id: 1, gardener: "Priya", crop: "Tomatoes" },
  { id: 2, gardener: "Owen", crop: "Pumpkins" },
];

function logger(req, res, next) {
  console.log(`${req.method} ${req.path}`);
  next();
}

function requireKey(req, res, next) {
  if (req.get("x-garden-key") !== "sunflower") {
    return res.status(401).json({ error: "Missing or wrong key" });
  }
  next();
}

function isFilled(value) {
  return typeof value === "string" && value.trim() !== "";
}

app.use(logger);
app.use(express.json());

app.get("/plots", (req, res) => {
  res.json(plots);
});

app.get("/plots/:id", (req, res) => {
  const plot = plots.find((p) => p.id === Number(req.params.id));
  if (!plot) {
    const err = new Error("Plot not found");
    err.status = 404;
    throw err;
  }
  res.json(plot);
});

app.post("/plots", requireKey, (req, res) => {
  const { gardener, crop } = req.body;
  if (!isFilled(gardener) || !isFilled(crop)) {
    return res.status(400).json({ error: "gardener and crop are required" });
  }
  const plot = { id: plots.length + 1, gardener, crop };
  plots.push(plot);
  res.status(201).json(plot);
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  res.status(status).json({ error: status === 500 ? "Something went wrong" : err.message });
});

app.listen(3000, () => {
  console.log("Garden sign-ups on port 3000");
});
=== tests
expr | GET /plots works and is logged | (async () => { const r = await $req("GET", "/plots"); return r.json().length === 2 && $logs().includes("GET /plots"); })()
expr | POST /plots without the key is 401 | (async () => { const r = await $req("POST", "/plots", { body: { gardener: "Mia", crop: "Beans" } }); return r.status === 401 && r.json().error === "Missing or wrong key"; })()
expr | A missing crop is 400 | (async () => { const r = await $req("POST", "/plots", { body: { gardener: "Mia" }, headers: { "x-garden-key": "sunflower" } }); return r.status === 400 && r.json().error === "gardener and crop are required"; })()
expr | A valid plot is created with 201 | (async () => { const r = await $req("POST", "/plots", { body: { gardener: "Mia", crop: "Beans" }, headers: { "x-garden-key": "sunflower" } }); return r.status === 201 && r.json().id === 3 && (await $req("GET", "/plots/3")).json().crop === "Beans"; })()
expr | Missing plots and routes get JSON 404s | (async () => { const a = await $req("GET", "/plots/99"); const b = await $req("GET", "/greenhouse"); return a.status === 404 && a.json().error === "Plot not found" && b.status === 404 && b.json().error === "Route not found"; })()
