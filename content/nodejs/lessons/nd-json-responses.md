---
title: Sending JSON
kind: theory_practice
---
=== theory
Most servers don't send sentences; they send **data** that other programs read. The usual format is JSON.

`res.end()` only accepts text, so turn your data into a JSON string with `JSON.stringify()` and set the `Content-Type` to `application/json` so the client knows how to read it:

```js
const shelf = { genre: "Mystery", books: 42 };

res.writeHead(200, { "Content-Type": "application/json" });
res.end(JSON.stringify(shelf));
```

The client receives:

```json
{"genre":"Mystery","books":42}
```

Because every JSON route repeats the same three steps (status, header, stringify), it's worth wrapping them in a small helper:

```js
function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

sendJson(res, 200, shelf);
```

Errors can be JSON too, like `{ "error": "Not found" }`. That way the client always gets the same kind of response and can show a helpful message.
=== task
Finish the weather station server in `index.js` (port `3000`).

1. Complete `sendJson(res, status, data)`: it already sends `data` as JSON; make it also set the status code and `Content-Type: application/json`.
2. `GET /readings` → `200` with the whole `readings` array (already done).
3. `GET /readings/warmest` → `200` with the single reading that has the highest `tempC`.
4. Anything else → `404` with `{ "error": "Not found" }`.
=== hint
To find the warmest, sort a copy: `[...readings].sort((a, b) => b.tempC - a.tempC)[0]`, or loop and keep the biggest.
=== starter
import http from "node:http";

const readings = [
  { station: "Harbor", tempC: 14, windKph: 22 },
  { station: "Ridge", tempC: 6, windKph: 41 },
  { station: "Valley", tempC: 17, windKph: 8 },
];

function sendJson(res, status, data) {
  // Set the status code and the Content-Type header first
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (url.pathname === "/readings") {
    sendJson(res, 200, readings);
  } else {
    // Add the /readings/warmest route above this one
    sendJson(res, 404, { error: "Not found" });
  }
});

server.listen(3000, () => {
  console.log("Weather station online");
});
=== solution
import http from "node:http";

const readings = [
  { station: "Harbor", tempC: 14, windKph: 22 },
  { station: "Ridge", tempC: 6, windKph: 41 },
  { station: "Valley", tempC: 17, windKph: 8 },
];

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (url.pathname === "/readings") {
    sendJson(res, 200, readings);
  } else if (url.pathname === "/readings/warmest") {
    const warmest = [...readings].sort((a, b) => b.tempC - a.tempC)[0];
    sendJson(res, 200, warmest);
  } else {
    sendJson(res, 404, { error: "Not found" });
  }
});

server.listen(3000, () => {
  console.log("Weather station online");
});
=== tests
expr | GET /readings returns all three readings | (await $req("GET", "/readings")).json().length === 3
expr | The Content-Type is application/json | (await $req("GET", "/readings")).headers["content-type"].startsWith("application/json")
expr | GET /readings/warmest returns Valley | (async () => { const r = await $req("GET", "/readings/warmest"); return r.status === 200 && r.json().station === "Valley"; })()
expr | Unknown paths get a 404 JSON error | (async () => { const r = await $req("GET", "/radar"); return r.status === 404 && r.json().error === "Not found"; })()
code | You used JSON.stringify | /JSON\.stringify\(/
