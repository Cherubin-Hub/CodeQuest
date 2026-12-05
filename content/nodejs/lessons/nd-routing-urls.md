---
title: Routing by URL and Method
kind: theory_practice
---
=== theory
Your server gets every request in the same function, so you decide what to send by looking at the request:

- `req.method`: the HTTP method, like `"GET"` or `"POST"`
- `req.url`: the path plus any query string, like `"/menu?day=friday"`

To split the path from the query, turn `req.url` into a `URL` object. It needs a base address because `req.url` is only the part after the host:

```js
const url = new URL(req.url, "http://localhost");

url.pathname;                  // "/menu"
url.searchParams.get("day");   // "friday"
url.searchParams.get("size");  // null (not in the URL)
```

Then branch with `if` statements. Choosing a reply based on the path is called **routing**:

```js
if (req.method === "GET" && url.pathname === "/menu") {
  res.end("Soup and toast");
} else {
  res.end("Nothing here");
}
```

`searchParams.get()` also decodes the text for you, so `?day=next%20week` gives `"next week"`.
=== task
Write a library server in `index.js` that listens on port `3000` and prints `Library server ready` when it starts.

1. If the method is not `GET`, reply `Only GET requests, please`.
2. `GET /` replies `Welcome to the Maple Street Library`.
3. `GET /hours` replies `Open 9 to 5`.
4. `GET /search?title=...` replies `Searching for: <title>`. With no `title`, reply `Searching for: everything`.
5. Any other path replies `Page not found` (you'll set a proper status code in the next lesson).
=== hint
Check `req.method !== "GET"` first. For the search, `url.searchParams.get("title") ?? "everything"` gives the fallback.
=== starter
import http from "node:http";

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  // Add the method check and the other routes
  if (url.pathname === "/") {
    res.end("Welcome to the Maple Street Library");
  } else {
    res.end("Page not found");
  }
});

server.listen(3000, () => {
  console.log("Library server ready");
});
=== solution
import http from "node:http";

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (req.method !== "GET") {
    res.end("Only GET requests, please");
  } else if (url.pathname === "/") {
    res.end("Welcome to the Maple Street Library");
  } else if (url.pathname === "/hours") {
    res.end("Open 9 to 5");
  } else if (url.pathname === "/search") {
    const title = url.searchParams.get("title") ?? "everything";
    res.end(`Searching for: ${title}`);
  } else {
    res.end("Page not found");
  }
});

server.listen(3000, () => {
  console.log("Library server ready");
});
=== tests
expr | GET /hours replies with the opening hours | (await $req("GET", "/hours")).body === "Open 9 to 5"
expr | GET /search reads the title | (await $req("GET", "/search?title=Tide%20Tables")).body === "Searching for: Tide Tables"
expr | GET /search without a title searches everything | (await $req("GET", "/search")).body === "Searching for: everything"
expr | Unknown paths reply Page not found | (await $req("GET", "/basement")).body === "Page not found"
expr | Other methods are refused | (await $req("POST", "/hours")).body === "Only GET requests, please"
