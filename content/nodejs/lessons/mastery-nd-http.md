---
title: Mastery Challenge
kind: mastery
---
=== theory
The Moonrise Music Festival needs a lineup API, and you're building it with nothing but `node:http`. This one pulls together everything from the chapter: routing on method and path, query strings, status codes, JSON responses and reading a request body. Take it one route at a time and run often.
=== task
In `index.js`, build a server on port `3000` that prints `Festival API on port 3000` when it starts. Every response is JSON (`Content-Type: application/json`). Use the `acts` array from the starter.

1. `GET /acts` → `200` with all acts. With `?stage=North`, only acts on that stage.
2. `GET /acts/<id>` (for example `/acts/2`) → `200` with that act, or `404` with `{ "error": "Act not found" }`.
3. `POST /acts` with a JSON body `{ "name": "...", "stage": "..." }` → add the act with `id` one higher than the largest existing id and reply `201` with the new act. If `name` or `stage` is missing (or the JSON is broken), reply `400` with `{ "error": "name and stage are required" }`.
4. Anything else → `404` with `{ "error": "Not found" }`.
=== hint
For `/acts/2`, check `url.pathname.startsWith("/acts/")` and use `Number(url.pathname.split("/")[2])`. Use `Math.max(...acts.map((a) => a.id)) + 1` for the next id.
=== starter
import http from "node:http";

const acts = [
  { id: 1, name: "The Lanterns", stage: "North" },
  { id: 2, name: "Echo Fox", stage: "South" },
  { id: 3, name: "Paper Comets", stage: "North" },
];

const server = http.createServer((req, res) => {
  // Route the requests here (replace this placeholder reply)
  res.end("Coming soon");
});

server.listen(3000, () => {
  console.log("Festival API on port 3000");
});
=== solution
import http from "node:http";

const acts = [
  { id: 1, name: "The Lanterns", stage: "North" },
  { id: 2, name: "Echo Fox", stage: "South" },
  { id: 3, name: "Paper Comets", stage: "North" },
];

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

function addAct(req, res) {
  let body = "";
  req.on("data", (chunk) => {
    body += chunk;
  });
  req.on("end", () => {
    let data;
    try {
      data = JSON.parse(body);
    } catch {
      data = {};
    }
    if (!data.name || !data.stage) {
      sendJson(res, 400, { error: "name and stage are required" });
      return;
    }
    const act = {
      id: Math.max(...acts.map((a) => a.id)) + 1,
      name: data.name,
      stage: data.stage,
    };
    acts.push(act);
    sendJson(res, 201, act);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const path = url.pathname;

  if (req.method === "GET" && path === "/acts") {
    const stage = url.searchParams.get("stage");
    const list = stage ? acts.filter((a) => a.stage === stage) : acts;
    sendJson(res, 200, list);
  } else if (req.method === "GET" && path.startsWith("/acts/")) {
    const id = Number(path.split("/")[2]);
    const act = acts.find((a) => a.id === id);
    if (act) {
      sendJson(res, 200, act);
    } else {
      sendJson(res, 404, { error: "Act not found" });
    }
  } else if (req.method === "POST" && path === "/acts") {
    addAct(req, res);
  } else {
    sendJson(res, 404, { error: "Not found" });
  }
});

server.listen(3000, () => {
  console.log("Festival API on port 3000");
});
=== tests
expr | GET /acts lists all acts as JSON | (async () => { const r = await $req("GET", "/acts"); return r.json().length === 3 && r.headers["content-type"].startsWith("application/json"); })()
expr | GET /acts?stage=North filters by stage | (async () => { const list = (await $req("GET", "/acts?stage=North")).json(); return list.length === 2 && list.every((a) => a.stage === "North"); })()
expr | GET /acts/2 finds Echo Fox and /acts/99 is 404 | (async () => { const a = await $req("GET", "/acts/2"); const b = await $req("GET", "/acts/99"); return a.json().name === "Echo Fox" && b.status === 404 && b.json().error === "Act not found"; })()
expr | POST /acts adds an act with the next id | (async () => { const r = await $req("POST", "/acts", { body: { name: "Velvet Tide", stage: "South" } }); return r.status === 201 && r.json().id === 4 && (await $req("GET", "/acts/4")).json().name === "Velvet Tide"; })()
expr | Missing fields get 400 and unknown paths 404 | (async () => { const a = await $req("POST", "/acts", { body: { name: "No Stage" } }); const b = await $req("GET", "/tickets"); return a.status === 400 && a.json().error === "name and stage are required" && b.status === 404 && b.json().error === "Not found"; })()
