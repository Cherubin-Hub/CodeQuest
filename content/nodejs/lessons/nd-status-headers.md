---
title: Status Codes and Headers
kind: theory_practice
---
=== theory
Every response carries a **status code** and some **headers** before the body. The status code tells the client how things went; headers describe the response.

| Code | Meaning |
|---|---|
| `200` | OK (the default) |
| `201` | Created |
| `400` | Bad request |
| `403` | Forbidden |
| `404` | Not found |
| `500` | Server error |

You can set them one at a time before calling `res.end()`:

```js
res.statusCode = 404;
res.setHeader("Content-Type", "text/plain; charset=utf-8");
res.end("That shelf is empty");
```

Or all at once with `res.writeHead(status, headers)`:

```js
res.writeHead(200, {
  "Content-Type": "text/html; charset=utf-8",
  "X-Greenhouse": "Fern Room",
});
res.end("<h1>Ferns</h1>");
```

`Content-Type` tells the client what kind of body it's getting, so a browser knows whether to show plain text or render HTML. Header names are not case-sensitive, and names starting with `X-` are a common way to add your own.
=== task
Build a bike rental server in `index.js` on port `3000` (print `Bike rentals open` when it starts). Every response must have the headers `Content-Type: text/plain; charset=utf-8` and `X-Rental-Shop: Spokes`.

1. `GET /bikes` → status `200`, body `3 bikes available`
2. `GET /bikes/admin` → status `403`, body `Staff only`
3. Anything else → status `404`, body `No such page`
=== hint
Set both headers at the top of the request function with `res.setHeader`, then set `res.statusCode` in each branch.
=== starter
import http from "node:http";

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  // Set the two headers for every response

  if (url.pathname === "/bikes") {
    res.end("3 bikes available");
  } else {
    res.end("No such page");
  }
});

server.listen(3000, () => {
  console.log("Bike rentals open");
});
=== solution
import http from "node:http";

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("X-Rental-Shop", "Spokes");

  if (url.pathname === "/bikes") {
    res.statusCode = 200;
    res.end("3 bikes available");
  } else if (url.pathname === "/bikes/admin") {
    res.statusCode = 403;
    res.end("Staff only");
  } else {
    res.statusCode = 404;
    res.end("No such page");
  }
});

server.listen(3000, () => {
  console.log("Bike rentals open");
});
=== tests
expr | GET /bikes is 200 with the bike count | (async () => { const r = await $req("GET", "/bikes"); return r.status === 200 && r.body === "3 bikes available"; })()
expr | Responses are plain text | (await $req("GET", "/bikes")).headers["content-type"] === "text/plain; charset=utf-8"
expr | Responses carry X-Rental-Shop | (await $req("GET", "/anything")).headers["x-rental-shop"] === "Spokes"
expr | GET /bikes/admin is 403 Staff only | (async () => { const r = await $req("GET", "/bikes/admin"); return r.status === 403 && r.body === "Staff only"; })()
expr | Unknown paths are 404 | (async () => { const r = await $req("GET", "/helmets"); return r.status === 404 && r.body === "No such page"; })()
