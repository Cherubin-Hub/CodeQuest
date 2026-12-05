---
title: Middleware Order
kind: theory_practice
---
=== theory
Express runs middleware and routes **in the order you register them**. Once a route sends a reply, the line stops, so anything registered after it never runs for that request:

```js
app.get("/menu", (req, res) => res.send("Pancakes"));
app.use(addFooter); // too late for /menu: the reply was already sent
```

Put middleware that every request needs (logging, headers, `express.json()`) at the top.

Middleware can also be attached to **one route** only. List it between the path and the handler, and it runs just for that route:

```js
function requireTicket(req, res, next) {
  if (!req.get("x-ticket")) {
    return res.status(401).json({ error: "Ticket required" });
  }
  next();
}

app.get("/backstage", requireTicket, (req, res) => {
  res.send("Welcome backstage");
});
```

`req.get(name)` reads a request header. When the ticket is missing, the middleware replies `401 Unauthorized` and **doesn't** call `next()`, so the handler never runs. With a ticket, `next()` passes control to the handler. You can chain several: `app.get(path, check1, check2, handler)`.
=== task
The sports club server in `index.js` has two problems to fix:

1. The middleware that sets the header `X-Club: Riverside Rowing` is registered after the routes, so no response gets it. Move it so **every** response has the header.
2. Finish `requireMember`: if the request has no `x-member-card` header, reply `401` with `{ "error": "Members only" }`; otherwise call `next()`. Use it as route-level middleware on `GET /locker-room` only.

`GET /schedule` stays public.
=== hint
Move the `app.use(...)` block above `app.get("/schedule", ...)`. Then write `app.get("/locker-room", requireMember, (req, res) => { ... })`.
=== starter
import express from "express";

const app = express();

function requireMember(req, res, next) {
  // Reply 401 when the x-member-card header is missing, otherwise call next()
  next();
}

app.get("/schedule", (req, res) => {
  res.json(["Mon 6am: Sculling", "Wed 7pm: Ergs", "Sat 8am: Regatta prep"]);
});

app.get("/locker-room", (req, res) => {
  res.send("Welcome to the locker room");
});

app.use((req, res, next) => {
  res.set("X-Club", "Riverside Rowing");
  next();
});

app.listen(3000, () => {
  console.log("Rowing club on port 3000");
});
=== solution
import express from "express";

const app = express();

function requireMember(req, res, next) {
  if (!req.get("x-member-card")) {
    return res.status(401).json({ error: "Members only" });
  }
  next();
}

app.use((req, res, next) => {
  res.set("X-Club", "Riverside Rowing");
  next();
});

app.get("/schedule", (req, res) => {
  res.json(["Mon 6am: Sculling", "Wed 7pm: Ergs", "Sat 8am: Regatta prep"]);
});

app.get("/locker-room", requireMember, (req, res) => {
  res.send("Welcome to the locker room");
});

app.listen(3000, () => {
  console.log("Rowing club on port 3000");
});
=== tests
expr | GET /schedule is public and has X-Club | (async () => { const r = await $req("GET", "/schedule"); return r.status === 200 && r.headers["x-club"] === "Riverside Rowing"; })()
expr | The locker room without a card is 401 | (async () => { const r = await $req("GET", "/locker-room"); return r.status === 401 && r.json().error === "Members only"; })()
expr | The locker room with a card lets you in | (async () => { const r = await $req("GET", "/locker-room", { headers: { "x-member-card": "RR-1042" } }); return r.status === 200 && r.body === "Welcome to the locker room"; })()
code | requireMember is used on the /locker-room route | /app\.get\(\s*["']\/locker-room["']\s*,\s*requireMember/
