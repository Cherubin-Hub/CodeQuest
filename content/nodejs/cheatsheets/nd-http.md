## A server with node:http
```js
import http from "node:http";

const server = http.createServer((req, res) => {
  res.end("Hello, visitor");
});

server.listen(3000, () => {
  console.log("Listening on port 3000");
});
```
The function runs once per request. `res.end()` sends the reply and finishes it.

## Routing on method and path
```js
const url = new URL(req.url, "http://localhost");

if (req.method === "GET" && url.pathname === "/menu") {
  res.end("Soup of the day");
}
url.searchParams.get("size"); // "?size=large" → "large", missing → null
```

## Status codes and headers
```js
res.statusCode = 404;
res.setHeader("Content-Type", "text/plain; charset=utf-8");
res.end("Not here");

res.writeHead(201, { "Content-Type": "text/plain" });
res.end("Created");
```
| Code | Meaning |
|---|---|
| `200` | OK (default) |
| `201` | Created |
| `400` | Bad request |
| `401` | Not signed in |
| `403` | Forbidden |
| `404` | Not found |
| `500` | Server error |

## Sending JSON
```js
function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

sendJson(res, 200, { open: true });
sendJson(res, 404, { error: "Not found" });
```

## Reading a request body
```js
let body = "";
req.on("data", (chunk) => {
  body += chunk;
});
req.on("end", () => {
  try {
    const data = JSON.parse(body);
    sendJson(res, 201, data);
  } catch {
    sendJson(res, 400, { error: "Invalid JSON" });
  }
});
```
Use the body only inside the `"end"` handler.

## Always reply
Every request must end with `res.end()`. A branch that forgets to reply leaves the visitor waiting forever.
