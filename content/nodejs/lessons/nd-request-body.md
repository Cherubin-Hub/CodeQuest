---
title: Reading the Request Body
kind: theory_practice
---
=== theory
A `POST` request usually carries data in its **body**, for example a JSON form. With `node:http` the body doesn't arrive all at once: it streams in as chunks. `req` is an event emitter, so you listen for two events:

- `"data"` fires for each chunk
- `"end"` fires when the whole body has arrived

```js
let body = "";

req.on("data", (chunk) => {
  body += chunk;
});

req.on("end", () => {
  const order = JSON.parse(body);
  res.end(`Got an order for ${order.cups} cups`);
});
```

Only use the body inside the `"end"` handler; before that it's incomplete.

Clients can send broken JSON, and `JSON.parse` throws on it. Wrap it in `try`/`catch` and reply with `400 Bad Request` instead of letting the server crash:

```js
try {
  const order = JSON.parse(body);
  // ... handle the order
} catch {
  res.statusCode = 400;
  res.end("That wasn't valid JSON");
}
```
=== task
Finish the pet shelter server in `index.js` (port `3000`). `sendJson` is ready to use.

1. `POST /adoptions` with a JSON body like `{ "pet": "Biscuit", "adopter": "Ana" }`:
   - read the body with `data`/`end` events and parse it
   - push `{ pet, adopter }` into the `adoptions` array
   - reply `201` with `{ "message": "Ana is adopting Biscuit!" }` (using the names sent)
2. If the body isn't valid JSON, reply `400` with `{ "error": "Invalid JSON" }`.
3. `GET /adoptions` replies `200` with the `adoptions` array (already done).
=== hint
Inside `req.on("end", ...)`, put `JSON.parse(body)` in a `try` block and call `sendJson(res, 400, ...)` in the `catch`.
=== starter
import http from "node:http";

const adoptions = [];

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (req.method === "GET" && url.pathname === "/adoptions") {
    sendJson(res, 200, adoptions);
  } else if (req.method === "POST" && url.pathname === "/adoptions") {
    // Replace this line: collect the body, parse it, save the adoption and reply 201
    sendJson(res, 501, { error: "Not built yet" });
  } else {
    sendJson(res, 404, { error: "Not found" });
  }
});

server.listen(3000, () => {
  console.log("Shelter server listening");
});
=== solution
import http from "node:http";

const adoptions = [];

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (req.method === "GET" && url.pathname === "/adoptions") {
    sendJson(res, 200, adoptions);
  } else if (req.method === "POST" && url.pathname === "/adoptions") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      try {
        const { pet, adopter } = JSON.parse(body);
        adoptions.push({ pet, adopter });
        sendJson(res, 201, { message: `${adopter} is adopting ${pet}!` });
      } catch {
        sendJson(res, 400, { error: "Invalid JSON" });
      }
    });
  } else {
    sendJson(res, 404, { error: "Not found" });
  }
});

server.listen(3000, () => {
  console.log("Shelter server listening");
});
=== tests
expr | POST /adoptions replies 201 with the message | (async () => { const r = await $req("POST", "/adoptions", { body: { pet: "Biscuit", adopter: "Ana" } }); return r.status === 201 && r.json().message === "Ana is adopting Biscuit!"; })()
expr | New adoptions show up in GET /adoptions | (async () => { await $req("POST", "/adoptions", { body: { pet: "Mochi", adopter: "Leo" } }); return (await $req("GET", "/adoptions")).json().some((a) => a.pet === "Mochi" && a.adopter === "Leo"); })()
expr | Broken JSON gets a 400 error | (async () => { const r = await $req("POST", "/adoptions", { body: "{oops", headers: { "content-type": "application/json" } }); return r.status === 400 && r.json().error === "Invalid JSON"; })()
code | You listened for the data event | /\.on\(\s*["']data["']/
