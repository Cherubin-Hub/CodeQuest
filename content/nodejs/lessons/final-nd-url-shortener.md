---
title: Final: URL Shortener
kind: mastery
xp: 40
gems: 10
---
=== theory
The sports club keeps sharing long links to fixtures, maps and sign-up forms. Build them a tiny link shortener with Express: post a long URL, get a short code back, and every visit to the code redirects to the real page and counts the click. Routing, params, validation, status codes and redirects all play a part.
=== task
Store links in memory in the `links` Map (`code` → `{ url, visits }`).

1. `POST /links` with JSON `{ "url": "..." }`. The url is valid only if `new URL(url)` does not throw **and** its `protocol` is `"http:"` or `"https:"`. If not valid (or missing), respond `400` with `{ "error": "A valid http(s) url is required" }`.
2. For a valid url, make a 6-character code with `randomUUID().slice(0, 6)`, store `{ url, visits: 0 }` and respond `201` with `{ "code": ..., "url": ... }`.
3. `GET /:code` adds 1 to `visits` and redirects (302) to the stored url with `res.redirect(url)`.
4. `GET /stats/:code` responds with `{ "code": ..., "url": ..., "visits": ... }`.
5. Unknown codes on both GET routes respond `404` with `{ "error": "Link not found" }`.
=== hint
Wrap `new URL(url)` in `try { ... } catch { ... }` inside a small `isValidUrl(url)` helper that returns `true` or `false`.
=== starter
import express from "express";
import { randomUUID } from "node:crypto";

const app = express();
app.use(express.json());

const links = new Map();

// Build POST /links, GET /stats/:code and GET /:code

app.listen(3000, () => {
  console.log("Shortener running on port 3000");
});
=== solution
import express from "express";
import { randomUUID } from "node:crypto";

const app = express();
app.use(express.json());

const links = new Map();

function isValidUrl(url) {
  try {
    const { protocol } = new URL(url);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

app.post("/links", (req, res) => {
  const { url } = req.body;
  if (typeof url !== "string" || !isValidUrl(url)) {
    return res.status(400).json({ error: "A valid http(s) url is required" });
  }
  const code = randomUUID().slice(0, 6);
  links.set(code, { url, visits: 0 });
  res.status(201).json({ code, url });
});

app.get("/stats/:code", (req, res) => {
  const link = links.get(req.params.code);
  if (!link) {
    return res.status(404).json({ error: "Link not found" });
  }
  res.json({ code: req.params.code, url: link.url, visits: link.visits });
});

app.get("/:code", (req, res) => {
  const link = links.get(req.params.code);
  if (!link) {
    return res.status(404).json({ error: "Link not found" });
  }
  link.visits++;
  res.redirect(link.url);
});

app.listen(3000, () => {
  console.log("Shortener running on port 3000");
});
=== tests
expr | POST /links answers 201 with a 6-character code | (async () => { const r = await $req("POST", "/links", { body: { url: "https://club.example/fixtures" } }); const d = r.json(); return r.status === 201 && typeof d.code === "string" && d.code.length === 6 && d.url === "https://club.example/fixtures"; })()
expr | Invalid or missing urls answer 400 | (async () => { const a = await $req("POST", "/links", { body: { url: "not a link" } }); const b = await $req("POST", "/links", { body: { url: "ftp://files.example/map" } }); const c = await $req("POST", "/links", { body: {} }); return [a, b, c].every((r) => r.status === 400) && a.json().error === "A valid http(s) url is required"; })()
expr | GET /:code redirects with 302 to the stored url | (async () => { const { code } = (await $req("POST", "/links", { body: { url: "https://club.example/map" } })).json(); const r = await $req("GET", "/" + code); return r.status === 302 && r.headers.location === "https://club.example/map"; })()
expr | /stats/:code counts every visit | (async () => { const { code } = (await $req("POST", "/links", { body: { url: "https://club.example/join" } })).json(); await $req("GET", "/" + code); await $req("GET", "/" + code); const s = (await $req("GET", "/stats/" + code)).json(); return s.code === code && s.url === "https://club.example/join" && s.visits === 2; })()
expr | Unknown codes answer 404 on both routes | (async () => { const a = await $req("GET", "/zzzzzz"); const b = await $req("GET", "/stats/zzzzzz"); return a.status === 404 && b.status === 404 && a.json().error === "Link not found"; })()
