## Install and start
```bash
npm install express
```
```js
import express from "express";

const app = express();

app.get("/", (req, res) => {
  res.send("Welcome!");
});

app.listen(3000, () => {
  console.log("Ready on port 3000");
});
```
Unregistered paths get an automatic `404` (`Cannot GET /path`).

## Sending replies
| Method | Sends |
|---|---|
| `res.send(text)` | Text or HTML |
| `res.json(data)` | JSON with the right header |
| `res.status(201)` | Sets the status (chainable) |
| `res.sendStatus(204)` | Status only |

```js
res.status(404).json({ error: "Not found" });
```

## Route parameters
```js
app.get("/rooms/:id", (req, res) => {
  const id = Number(req.params.id); // params are strings
  const room = rooms.find((r) => r.id === id);
  if (!room) {
    return res.status(404).json({ error: "Room not found" });
  }
  res.json(room);
});
```

## Query strings
```js
// GET /books?author=Okafor&max=3
const { author, max } = req.query; // strings or undefined
let results = books;
if (author) results = results.filter((b) => b.author === author);
if (max) results = results.slice(0, Number(max));
res.json(results);
```

## JSON bodies
```js
app.use(express.json());

app.post("/rsvps", (req, res) => {
  const rsvp = { id: rsvps.length + 1, guest: req.body.guest };
  rsvps.push(rsvp);
  res.status(201).json(rsvp);
});
```

## Routers in their own file
```js
// routes/rooms.js
import express from "express";
const router = express.Router();
router.get("/", (req, res) => res.json(rooms));
router.get("/:id", (req, res) => { /* ... */ });
export default router;
```
```js
// index.js
import roomsRouter from "./routes/rooms.js";
app.use("/api/rooms", roomsRouter);
```
`GET /api/rooms/2` reaches the router's `/:id` route.
