## A middleware function
```js
function logger(req, res, next) {
  console.log(`${req.method} ${req.path}`);
  next();
}

app.use(logger); // runs for every request
```
Each middleware must either reply or call `next()`.

## Order matters
```js
app.use(logger);           // 1. every request
app.use(express.json());   // 2. parse bodies
app.get("/items", ...);    // 3. routes
app.use(notFound);         // 4. nothing matched
app.use(errorHandler);     // 5. errors, always last
```

## Route-level middleware
```js
function requireTicket(req, res, next) {
  if (!req.get("x-ticket")) {
    return res.status(401).json({ error: "Ticket required" });
  }
  next();
}

app.get("/backstage", requireTicket, (req, res) => {
  res.send("Welcome backstage");
});
```
`req.get(name)` reads a request header.

## Validation
```js
function validateBooking(body) {
  if (typeof body.name !== "string" || body.name.trim() === "") {
    return "name is required";
  }
  if (!Number.isInteger(body.nights) || body.nights < 1) {
    return "nights must be at least 1";
  }
  return null;
}

const error = validateBooking(req.body);
if (error) return res.status(400).json({ error });
```

## Throwing errors with a status
```js
const err = new Error("Ticket not found");
err.status = 404;
throw err; // async handlers that reject work too
```

## 404 catch-all and error handler
```js
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  if (status === 500) console.error(err.message);
  res.status(status).json({
    error: status === 500 ? "Something went wrong" : err.message,
  });
});
```
| Parameters | Kind |
|---|---|
| `(req, res, next)` | Normal middleware |
| `(err, req, res, next)` | Error handler |
