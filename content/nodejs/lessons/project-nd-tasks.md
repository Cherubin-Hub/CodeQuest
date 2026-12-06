---
title: Final Project: Task Manager API
kind: project
xp: 100
gems: 25
---
=== theory
This is the **final project of the Beginner level**. Pass every requirement and the level is complete!

A small team wants a **Task Manager API** to plan their week. Each task has a title, a priority (`low`, `medium` or `high`) and a `done` flag. You will build the whole backend from an almost empty editor:

- a **store module** that keeps the tasks in `tasks.json`, so nothing is lost on restart,
- full **CRUD routes** for `/tasks`, with **filtering** by query string,
- **validation** that answers `400` with a clear JSON error,
- a **stats** route that summarises the board,
- a **logger** middleware, a **404 catch-all** and an **error handler**.

It pulls together everything from this level: ES modules, `node:fs/promises` and error codes, `async`/`await`, Express routing, route params and query strings, middleware order, REST status codes and saving data to a JSON file.

A few tips:

1. **Build in small steps.** Get `store.js` working first, then `GET` and `POST`, then the rest. Run the tests often: each one is a requirement on the checklist.
2. **Write one validation helper** for priority and reuse it in `POST` and `PATCH`.
3. **Mind the order:** `express.json()` and the logger first, then the routes, then the 404 catch-all, and the error handler last.
=== task
Split the code into `store.js` and `index.js`. The server listens on port `3000`.

1. **Store:** `store.js` exports `async loadTasks()` and `async saveTasks(tasks)` using `node:fs/promises`. `loadTasks()` returns the parsed `tasks.json`, or `[]` if the file does not exist yet (`err.code === "ENOENT"`; rethrow other errors). `saveTasks()` writes `JSON.stringify(tasks, null, 2)`. Save after every change.
2. **Logger:** a middleware logs `METHOD URL` for every request (for example `GET /tasks?priority=high`), then calls `next()`.
3. **Create:** `POST /tasks` with `{ title, priority }`. `title` must be a non-empty string (after trimming), else `400` `{ "error": "title is required" }`. `priority` is optional (default `"medium"`) but must be `"low"`, `"medium"` or `"high"`, else `400` `{ "error": "priority must be low, medium or high" }`. Create `{ id, title, priority, done: false }` with the trimmed title (`id` = highest id + 1, starting at 1) and respond `201` with the task.
4. **List and filter:** `GET /tasks` returns all tasks. `?priority=high` keeps only that priority; `?done=true` or `?done=false` keeps only finished or open tasks. Both filters can be combined.
5. **Read one:** `GET /tasks/:id` returns the task, or `404` `{ "error": "Task not found" }`.
6. **Update:** `PATCH /tasks/:id` may change `title`, `priority` and/or `done`. Missing task → `404` `{ "error": "Task not found" }`. Invalid values → `400` with the same title/priority errors as `POST`, or `{ "error": "done must be true or false" }` if `done` is not a boolean. Otherwise save and return the updated task.
7. **Delete:** `DELETE /tasks/:id` → `204` with no body, or `404` `{ "error": "Task not found" }`.
8. **Stats:** `GET /stats` returns `{ total, done, open, byPriority: { low, medium, high } }` (counts).
9. **Errors:** unknown routes → `404` `{ "error": "Route not found" }`. Error middleware: status `err.status || 500`, body `{ "error": "Invalid JSON" }` when the status is `400`, otherwise `{ "error": "Something went wrong" }`.
=== hint
Start every route handler with `const tasks = await loadTasks();`, change the array, then `await saveTasks(tasks)`. Keep the priorities in an array and check them with `.includes()`.

Query strings are always strings, so compare `req.query.done` to `"true"` and turn it into a boolean before filtering. For `PATCH`, only validate the fields that are actually in the body (`req.body.title !== undefined`), and validate everything before you change the task.
=== starter
==> index.js <==
import express from "express";
import { loadTasks, saveTasks } from "./store.js";

const PRIORITIES = ["low", "medium", "high"];

const app = express();
app.use(express.json());

// 1. Logger middleware

// 2. POST /tasks, GET /tasks (with filters), GET /tasks/:id

// 3. PATCH /tasks/:id and DELETE /tasks/:id

// 4. GET /stats

// 5. 404 catch-all and error handler

app.listen(3000, () => {
  console.log("Task Manager API on port 3000");
});

==> store.js <==
import fs from "node:fs/promises";

const FILE = "tasks.json";

export async function loadTasks() {
  // Return the tasks, or [] if the file does not exist yet
}

export async function saveTasks(tasks) {
  // Write the tasks to FILE, pretty-printed
}
=== solution
==> index.js <==
import express from "express";
import { loadTasks, saveTasks } from "./store.js";

const PRIORITIES = ["low", "medium", "high"];

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

function validTitle(title) {
  return typeof title === "string" && title.trim() !== "";
}

function findTask(tasks, id) {
  return tasks.find((t) => t.id === Number(id));
}

app.post("/tasks", async (req, res) => {
  const { title, priority = "medium" } = req.body;
  if (!validTitle(title)) {
    return res.status(400).json({ error: "title is required" });
  }
  if (!PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: "priority must be low, medium or high" });
  }
  const tasks = await loadTasks();
  const task = {
    id: Math.max(0, ...tasks.map((t) => t.id)) + 1,
    title: title.trim(),
    priority,
    done: false,
  };
  tasks.push(task);
  await saveTasks(tasks);
  res.status(201).json(task);
});

app.get("/tasks", async (req, res) => {
  let results = await loadTasks();
  if (req.query.priority) {
    results = results.filter((t) => t.priority === req.query.priority);
  }
  if (req.query.done) {
    const done = req.query.done === "true";
    results = results.filter((t) => t.done === done);
  }
  res.json(results);
});

app.get("/tasks/:id", async (req, res) => {
  const task = findTask(await loadTasks(), req.params.id);
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }
  res.json(task);
});

app.patch("/tasks/:id", async (req, res) => {
  const tasks = await loadTasks();
  const task = findTask(tasks, req.params.id);
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }
  const { title, priority, done } = req.body;
  if (title !== undefined && !validTitle(title)) {
    return res.status(400).json({ error: "title is required" });
  }
  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: "priority must be low, medium or high" });
  }
  if (done !== undefined && typeof done !== "boolean") {
    return res.status(400).json({ error: "done must be true or false" });
  }
  if (title !== undefined) task.title = title.trim();
  if (priority !== undefined) task.priority = priority;
  if (done !== undefined) task.done = done;
  await saveTasks(tasks);
  res.json(task);
});

app.delete("/tasks/:id", async (req, res) => {
  const tasks = await loadTasks();
  const index = tasks.findIndex((t) => t.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: "Task not found" });
  }
  tasks.splice(index, 1);
  await saveTasks(tasks);
  res.sendStatus(204);
});

app.get("/stats", async (req, res) => {
  const tasks = await loadTasks();
  const done = tasks.filter((t) => t.done).length;
  const byPriority = { low: 0, medium: 0, high: 0 };
  for (const task of tasks) {
    byPriority[task.priority] += 1;
  }
  res.json({ total: tasks.length, done, open: tasks.length - done, byPriority });
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: status === 400 ? "Invalid JSON" : "Something went wrong" });
});

app.listen(3000, () => {
  console.log("Task Manager API on port 3000");
});

==> store.js <==
import fs from "node:fs/promises";

const FILE = "tasks.json";

export async function loadTasks() {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

export async function saveTasks(tasks) {
  await fs.writeFile(FILE, JSON.stringify(tasks, null, 2));
}
=== tests
expr | loadTasks() returns [] while tasks.json does not exist | (async () => { const t = await $exports("store.js").loadTasks(); return Array.isArray(t) && t.length === 0 && $file("tasks.json") === null; })()
expr | POST /tasks answers 201 with { id, title, priority, done: false } | (async () => { const a = await $req("POST", "/tasks", { body: { title: "  Write the release notes  ", priority: "high" } }); const b = await $req("POST", "/tasks", { body: { title: "Book the team lunch" } }); const x = a.json(); const y = b.json(); return a.status === 201 && x.id === 1 && x.title === "Write the release notes" && x.priority === "high" && x.done === false && b.status === 201 && y.id === 2 && y.priority === "medium"; })()
expr | New tasks are saved to tasks.json, pretty-printed | (async () => { const text = $file("tasks.json") ?? ""; const saved = JSON.parse(text || "[]"); return saved.length === 2 && saved[1].title === "Book the team lunch" && text.includes("\n    \"title\": \"Book the team lunch\""); })()
expr | POST without a title answers 400 "title is required" | (async () => { const a = await $req("POST", "/tasks", { body: { title: "   " } }); const b = await $req("POST", "/tasks", { body: { priority: "low" } }); return a.status === 400 && a.json().error === "title is required" && b.status === 400 && b.json().error === "title is required"; })()
expr | POST with an unknown priority answers 400 | (async () => { const r = await $req("POST", "/tasks", { body: { title: "Fix the printer", priority: "urgent" } }); return r.status === 400 && r.json().error === "priority must be low, medium or high" && JSON.parse($file("tasks.json")).length === 2; })()
expr | GET /tasks/:id returns one task, or 404 "Task not found" | (async () => { const a = await $req("GET", "/tasks/2"); const b = await $req("GET", "/tasks/42"); return a.status === 200 && a.json().title === "Book the team lunch" && b.status === 404 && b.json().error === "Task not found"; })()
expr | PATCH /tasks/:id updates done and priority and saves the change | (async () => { await $req("POST", "/tasks", { body: { title: "Clean the backlog", priority: "low" } }); const r = await $req("PATCH", "/tasks/2", { body: { done: true, priority: "high" } }); const d = r.json(); const saved = JSON.parse($file("tasks.json")).find((t) => t.id === 2); return r.status === 200 && d.done === true && d.priority === "high" && d.title === "Book the team lunch" && saved.done === true && saved.priority === "high"; })()
expr | PATCH rejects bad values with 400 and missing tasks with 404 | (async () => { const a = await $req("PATCH", "/tasks/1", { body: { done: "yes" } }); const b = await $req("PATCH", "/tasks/1", { body: { priority: "someday" } }); const c = await $req("PATCH", "/tasks/1", { body: { title: "" } }); const m = await $req("PATCH", "/tasks/99", { body: { done: true } }); const t1 = JSON.parse($file("tasks.json")).find((t) => t.id === 1); return a.status === 400 && a.json().error === "done must be true or false" && b.status === 400 && b.json().error === "priority must be low, medium or high" && c.status === 400 && c.json().error === "title is required" && m.status === 404 && m.json().error === "Task not found" && t1.done === false && t1.priority === "high"; })()
expr | GET /tasks filters by ?priority= and ?done= (also combined) | (async () => { const all = (await $req("GET", "/tasks")).json(); const high = (await $req("GET", "/tasks?priority=high")).json(); const open = (await $req("GET", "/tasks?done=false")).json(); const both = (await $req("GET", "/tasks?priority=high&done=true")).json(); return all.length === 3 && high.length === 2 && open.length === 2 && open.every((t) => !t.done) && both.length === 1 && both[0].id === 2; })()
expr | GET /stats counts total, done, open and tasks per priority | (async () => { const s = (await $req("GET", "/stats")).json(); return s.total === 3 && s.done === 1 && s.open === 2 && s.byPriority && s.byPriority.low === 1 && s.byPriority.medium === 0 && s.byPriority.high === 2; })()
expr | DELETE /tasks/:id answers 204, removes it from the file, then 404 | (async () => { const a = await $req("DELETE", "/tasks/3"); const b = await $req("DELETE", "/tasks/3"); const saved = JSON.parse($file("tasks.json")); return a.status === 204 && b.status === 404 && b.json().error === "Task not found" && saved.length === 2 && !saved.some((t) => t.id === 3); })()
expr | A logger middleware logs the method and URL of every request | $logs().includes("GET /tasks?priority=high") && $logs().includes("DELETE /tasks/3")
expr | Unknown routes answer 404 "Route not found" | (async () => { const r = await $req("GET", "/projects"); return r.status === 404 && r.json().error === "Route not found"; })()
expr | Broken JSON gets 400 "Invalid JSON" from the error handler | (async () => { const r = await $req("POST", "/tasks", { body: "{ title:", headers: { "content-type": "application/json" } }); return r.status === 400 && r.json().error === "Invalid JSON"; })()
