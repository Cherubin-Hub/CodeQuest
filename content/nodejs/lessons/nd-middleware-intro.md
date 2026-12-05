---
title: What Is Middleware?
kind: theory_practice
---
=== theory
In Express, a request passes through a line of functions before a route answers it. Each function in that line is **middleware**. You've already used one: `express.json()`.

A middleware function gets three arguments: `req`, `res` and `next`. It can look at the request, change it, or reply early. When it's done, it calls `next()` to hand the request to the next function in line:

```js
function stamp(req, res, next) {
  req.arrivedAt = "morning shift";
  next();
}

app.use(stamp);

app.get("/tickets", (req, res) => {
  res.send(`Sold during the ${req.arrivedAt}`);
});
```

`app.use(fn)` runs the middleware for **every** request, whatever the path or method.

If a middleware neither replies nor calls `next()`, the request just hangs: the visitor waits forever. So every middleware must do one or the other.

A classic first middleware is a **logger** that prints each request as it arrives, using `req.method` and `req.path`. It's the quickest way to see what your server is actually receiving.
=== task
In `index.js`, add a request logger to the recipe box server (port `3000`):

1. Write a function named `logger(req, res, next)` that prints `[log] <METHOD> <path>`, for example `[log] GET /recipes`, then calls `next()`.
2. Register it with `app.use(logger)` before the routes.

Every request should be logged, even ones for paths that don't exist.
=== hint
Inside `logger`, print a template literal built from `req.method` and `req.path` (starting with `[log] `), then call `next();`.
=== starter
import express from "express";

const app = express();

// Write the logger middleware and register it here

app.get("/recipes", (req, res) => {
  res.json(["Lemon Drizzle", "Mushroom Risotto", "Tomato Soup"]);
});

app.listen(3000, () => {
  console.log("Recipe box on port 3000");
});
=== solution
import express from "express";

const app = express();

function logger(req, res, next) {
  console.log(`[log] ${req.method} ${req.path}`);
  next();
}

app.use(logger);

app.get("/recipes", (req, res) => {
  res.json(["Lemon Drizzle", "Mushroom Risotto", "Tomato Soup"]);
});

app.listen(3000, () => {
  console.log("Recipe box on port 3000");
});
=== tests
expr | logger is a function | typeof logger === "function"
expr | GET /recipes is logged | (async () => { await $req("GET", "/recipes"); return $logs().includes("[log] GET /recipes"); })()
expr | The route still answers after the logger | (async () => { const r = await $req("GET", "/recipes"); return r.status === 200 && r.json().length === 3; })()
expr | Unknown paths are logged too | (async () => { await $req("POST", "/pantry"); return $logs().includes("[log] POST /pantry"); })()
code | You called next() | /next\(\)/
