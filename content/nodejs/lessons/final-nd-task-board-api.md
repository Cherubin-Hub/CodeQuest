---
title: Final: Task Board API
kind: mastery
xp: 40
gems: 10
---
=== theory
Last challenge! The robotics club wants a task board for their build season: cards that move from "todo" to "doing" to "done". Build the complete backend: CRUD routes, validation, a 404 catch-all, error middleware, and a JSON file so nothing is lost when the server restarts.
=== task
Keep the tasks in `tasks.json` using `node:fs/promises`. The file does not exist at first.

1. `loadTasks()` returns the parsed file, or `[]` if reading fails with `err.code === "ENOENT"` (rethrow other errors). `saveTasks(tasks)` writes `JSON.stringify(tasks, null, 2)`. Save after every change.
2. `GET /tasks` returns all tasks; with `?status=`, only tasks with that status.
3. `POST /tasks` needs a non-empty `title` (else `400` `{ "error": "title is required" }`). Create `{ id, title, status: "todo" }` (`id` = highest id + 1, starting at 1) and respond `201`.
4. `PATCH /tasks/:id` with `{ "status": ... }`: missing task → `404` `{ "error": "Task not found" }`; status not `"todo"`, `"doing"` or `"done"` → `400` `{ "error": "status must be todo, doing or done" }`; otherwise update, save and return the task.
5. `DELETE /tasks/:id` → `204`, or `404` with the same error.
6. Unknown routes → `404` `{ "error": "Route not found" }`. Error middleware: status `err.status || 500`, body `{ "error": "Invalid JSON" }` when the status is 400, otherwise `{ "error": "Something went wrong" }`.
=== hint
Make every handler `async` and start it with `const tasks = await loadTasks();`. Keep the allowed statuses in an array and use `.includes()`.
=== starter
import express from "express";
import fs from "node:fs/promises";

const FILE = "tasks.json";
const STATUSES = ["todo", "doing", "done"];

const app = express();
app.use(express.json());

async function loadTasks() {
  // Return the tasks, or [] if the file does not exist yet
}

async function saveTasks(tasks) {
  // Write the tasks to FILE
}

// Routes, the 404 catch-all and the error handler go here

app.listen(3000, () => {
  console.log("Task board API on port 3000");
});
=== solution
import express from "express";
import fs from "node:fs/promises";

const FILE = "tasks.json";
const STATUSES = ["todo", "doing", "done"];

const app = express();
app.use(express.json());

async function loadTasks() {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

async function saveTasks(tasks) {
  await fs.writeFile(FILE, JSON.stringify(tasks, null, 2));
}

app.get("/tasks", async (req, res) => {
  const tasks = await loadTasks();
  if (req.query.status) {
    return res.json(tasks.filter((t) => t.status === req.query.status));
  }
  res.json(tasks);
});

app.post("/tasks", async (req, res) => {
  const { title } = req.body;
  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "title is required" });
  }
  const tasks = await loadTasks();
  const task = { id: Math.max(0, ...tasks.map((t) => t.id)) + 1, title, status: "todo" };
  tasks.push(task);
  await saveTasks(tasks);
  res.status(201).json(task);
});

app.patch("/tasks/:id", async (req, res) => {
  const tasks = await loadTasks();
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }
  if (!STATUSES.includes(req.body.status)) {
    return res.status(400).json({ error: "status must be todo, doing or done" });
  }
  task.status = req.body.status;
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

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: status === 400 ? "Invalid JSON" : "Something went wrong" });
});

app.listen(3000, () => {
  console.log("Task board API on port 3000");
});
=== tests
expr | GET /tasks starts empty, POST creates task 1 and saves tasks.json | (async () => { const empty = (await $req("GET", "/tasks")).json(); const r = await $req("POST", "/tasks", { body: { title: "Wire the gripper" } }); const d = r.json(); const saved = JSON.parse($file("tasks.json") ?? "[]"); return Array.isArray(empty) && empty.length === 0 && r.status === 201 && d.id === 1 && d.status === "todo" && saved.length === 1; })()
expr | POST without a title answers 400 | (async () => { const r = await $req("POST", "/tasks", { body: { title: "" } }); return r.status === 400 && r.json().error === "title is required"; })()
expr | PATCH validates the status, saves it and answers 404 for missing tasks | (async () => { await $req("POST", "/tasks", { body: { title: "Test the battery" } }); const ok = await $req("PATCH", "/tasks/2", { body: { status: "doing" } }); const bad = await $req("PATCH", "/tasks/2", { body: { status: "sleeping" } }); const missing = await $req("PATCH", "/tasks/99", { body: { status: "done" } }); const doing = (await $req("GET", "/tasks?status=doing")).json(); return ok.json().status === "doing" && bad.status === 400 && bad.json().error === "status must be todo, doing or done" && missing.status === 404 && doing.length === 1 && JSON.parse($file("tasks.json")).find((t) => t.id === 2).status === "doing"; })()
expr | DELETE answers 204 and removes the task from tasks.json | (async () => { const a = await $req("DELETE", "/tasks/1"); const b = await $req("DELETE", "/tasks/1"); return a.status === 204 && b.status === 404 && !JSON.parse($file("tasks.json")).some((t) => t.id === 1); })()
expr | Unknown routes and broken JSON get JSON errors | (async () => { const a = await $req("GET", "/boards"); const b = await $req("POST", "/tasks", { body: "{ title:", headers: { "content-type": "application/json" } }); return a.status === 404 && a.json().error === "Route not found" && b.status === 400 && b.json().error === "Invalid JSON"; })()
