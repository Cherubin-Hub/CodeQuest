---
title: Meet Express
kind: theory_practice
---
=== theory
With `node:http`, every route meant another `if`, and you set headers and status codes by hand. **Express** is the most popular Node package for web servers, and it takes care of that busywork.

CodeQuest has Express ready for you. On your own computer, you'd add it to a project first:

```bash
npm install express
```

An Express app registers one handler per route. `app.get(path, handler)` answers `GET` requests for that path, and `res.send()` sends the reply (it sets the `Content-Type` for you):

```js
import express from "express";

const app = express();

app.get("/exhibits", (req, res) => {
  res.send("Fossils, Maps, Clocks");
});

app.listen(3000, () => {
  console.log("Museum guide ready");
});
```

The handler gets the same `req` and `res` you know, with extra helpers added. Paths you didn't register get an automatic `404` with the text `Cannot GET /path`, so you don't need a catch-all `else` anymore.
=== task
Build the coffee roaster's site with Express in `index.js`:

1. `GET /` replies `Welcome to Ember Roasters`.
2. `GET /beans` replies `Today: Ethiopia, Colombia, Sumatra`.
3. Listen on port `3000` and print `Roastery open on port 3000` when ready.

Other paths should get Express's automatic 404.
=== hint
Add a second `app.get("/beans", (req, res) => { ... })`, then call `app.listen(3000, () => console.log(...))`.
=== starter
import express from "express";

const app = express();

app.get("/", (req, res) => {
  res.send("Welcome to Ember Roasters");
});

// Add the /beans route

// Start the server on port 3000
=== solution
import express from "express";

const app = express();

app.get("/", (req, res) => {
  res.send("Welcome to Ember Roasters");
});

app.get("/beans", (req, res) => {
  res.send("Today: Ethiopia, Colombia, Sumatra");
});

app.listen(3000, () => {
  console.log("Roastery open on port 3000");
});
=== tests
output | The ready message is printed | Roastery open on port 3000
expr | GET / welcomes visitors | (await $req("GET", "/")).body === "Welcome to Ember Roasters"
expr | GET /beans lists the beans | (await $req("GET", "/beans")).body === "Today: Ethiopia, Colombia, Sumatra"
expr | Unknown paths get a 404 | (await $req("GET", "/tea")).status === 404
code | You imported express | /from\s+["']express["']/
