---
title: Your First Web Server
kind: theory_practice
---
=== theory
A web server is a program that waits for **requests** and sends back **responses**. Node has one built in: the `node:http` module.

`http.createServer()` takes a function that runs once for every request. It receives two objects:

- `req` (the request): what the visitor asked for
- `res` (the response): what you send back

Calling `res.end(text)` sends the text and finishes the response. Then `server.listen(port, callback)` starts waiting for visitors on that port. The callback runs once the server is ready, which is a good moment to print a message.

```js
import http from "node:http";

const server = http.createServer((req, res) => {
  res.end("Welcome to the greenhouse");
});

server.listen(3000, () => {
  console.log("Greenhouse server is up");
});
```

On your own computer you could now open `http://localhost:3000` in a browser. In CodeQuest, the tests play the browser: they send requests to your server and read the replies.

A server keeps running until you stop it, so the program doesn't end by itself like the scripts you wrote before.
=== task
Build a server for a bakery in `index.js`:

1. Every request gets the response text `Fresh bread is ready!` (use `res.end`).
2. Listen on port `3000`.
3. When the server is ready, print `Bakery server on http://localhost:3000`.
=== hint
Call `res.end("Fresh bread is ready!")` inside the request function, then `server.listen(3000, () => { ... })` with a `console.log` inside.
=== starter
import http from "node:http";

const server = http.createServer((req, res) => {
  // Send the reply here
});

// Start listening on port 3000 and print the ready message
=== solution
import http from "node:http";

const server = http.createServer((req, res) => {
  res.end("Fresh bread is ready!");
});

server.listen(3000, () => {
  console.log("Bakery server on http://localhost:3000");
});
=== tests
output | The ready message is printed | Bakery server on http://localhost:3000
expr | GET / gets the bread message | (await $req("GET", "/")).body === "Fresh bread is ready!"
expr | Any other path gets the same reply | (await $req("GET", "/rolls")).body === "Fresh bread is ready!"
code | You used http.createServer | /createServer\(/
