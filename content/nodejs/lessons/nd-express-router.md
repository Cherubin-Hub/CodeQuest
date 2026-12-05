---
title: Splitting Routes with Router
kind: theory_practice
---
=== theory
As an app grows, one file full of routes gets hard to read. `express.Router()` creates a mini app that holds a group of related routes, which you can keep in its own file:

```js
// routes/rooms.js
import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  res.json(["Lobby", "Garden"]);
});

router.get("/:name", (req, res) => {
  res.send(`Visiting the ${req.params.name}`);
});

export default router;
```

Notice the paths inside the router are short: `/` and `/:name`. The full path comes from where you **mount** it in `index.js`:

```js
import roomsRouter from "./routes/rooms.js";

app.use("/api/rooms", roomsRouter);
```

Now `GET /api/rooms` reaches the router's `/` route, and `GET /api/rooms/Garden` reaches `/:name`. Moving the whole group somewhere else only means changing one line.
=== task
The space station app has two files.

In `routes/crew.js`:
1. Add `GET /:name` → the crew member with that exact `name` as JSON, or `404` with `{ "error": "Crew member not found" }`. (`GET /` is already done, and the file already exports the router.)

In `index.js`:
2. Import the router from `./routes/crew.js` and mount it at `/api/crew`.

Keep `GET /status` working.
=== hint
In `index.js`: `import crewRouter from "./routes/crew.js";` then `app.use("/api/crew", crewRouter);`.
=== starter
==> index.js <==
import express from "express";

const app = express();

// Import and mount the crew router at /api/crew

app.get("/status", (req, res) => {
  res.send("All systems nominal");
});

app.listen(3000, () => {
  console.log("Station control on port 3000");
});

==> routes/crew.js <==
import express from "express";

const router = express.Router();

const crew = [
  { name: "Kai", role: "Pilot" },
  { name: "Noor", role: "Engineer" },
  { name: "Tamsin", role: "Botanist" },
];

router.get("/", (req, res) => {
  res.json(crew);
});

// Add GET /:name

export default router;
=== solution
==> index.js <==
import express from "express";
import crewRouter from "./routes/crew.js";

const app = express();

app.use("/api/crew", crewRouter);

app.get("/status", (req, res) => {
  res.send("All systems nominal");
});

app.listen(3000, () => {
  console.log("Station control on port 3000");
});

==> routes/crew.js <==
import express from "express";

const router = express.Router();

const crew = [
  { name: "Kai", role: "Pilot" },
  { name: "Noor", role: "Engineer" },
  { name: "Tamsin", role: "Botanist" },
];

router.get("/", (req, res) => {
  res.json(crew);
});

router.get("/:name", (req, res) => {
  const member = crew.find((c) => c.name === req.params.name);
  if (!member) {
    return res.status(404).json({ error: "Crew member not found" });
  }
  res.json(member);
});

export default router;
=== tests
expr | GET /api/crew lists the crew | (await $req("GET", "/api/crew")).json().length === 3
expr | GET /api/crew/Noor finds the engineer | (await $req("GET", "/api/crew/Noor")).json().role === "Engineer"
expr | An unknown name is a 404 | (async () => { const r = await $req("GET", "/api/crew/Zed"); return r.status === 404 && r.json().error === "Crew member not found"; })()
expr | GET /status still works | (await $req("GET", "/status")).body === "All systems nominal"
code | You mounted the router at /api/crew | /app\.use\(\s*["']\/api\/crew["']/
