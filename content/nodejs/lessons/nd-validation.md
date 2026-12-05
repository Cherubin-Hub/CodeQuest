---
title: Validating Input
kind: theory_practice
---
=== theory
Never trust what a client sends. A `POST` body might be missing fields, have the wrong types, or hold numbers that make no sense. If you save it anyway, bad data spreads through your app.

**Validation** means checking the body before using it. When something is wrong, reply `400 Bad Request` with a clear message so the client can fix it.

Keeping the checks in their own function makes them easy to test and reuse. Have it return an error message, or `null` when everything is fine:

```js
function validateBooking(body) {
  if (typeof body.name !== "string" || body.name.trim() === "") {
    return "name is required";
  }
  if (!Number.isInteger(body.nights) || body.nights < 1) {
    return "nights must be a whole number of at least 1";
  }
  return null;
}

app.post("/bookings", (req, res) => {
  const error = validateBooking(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  // ... save the booking
});
```

`Number.isInteger()` rejects strings like `"3"`, decimals like `2.5` and missing values in one go. `{ error }` is shorthand for `{ error: error }`.
=== task
In `index.js`, protect the bakery's `POST /orders` route (port `3000`):

1. Write `validateOrder(body)` that returns:
   - `"item is required"` if `item` is not a non-empty string
   - `"quantity must be a whole number from 1 to 12"` if `quantity` is not an integer between 1 and 12
   - `null` if the order is valid
2. In `POST /orders`, reply `400` with `{ "error": <message> }` when validation fails. Valid orders are saved and get `201` with `{ id, item, quantity }` (that part is already written).
=== hint
Check the item first, then the quantity: `!Number.isInteger(q) || q < 1 || q > 12`.
=== starter
import express from "express";

const app = express();
app.use(express.json());

const orders = [];

function validateOrder(body) {
  // Return an error message, or null when the order is fine
  return null;
}

app.post("/orders", (req, res) => {
  // Reply 400 when validateOrder finds a problem
  const order = { id: orders.length + 1, item: req.body.item, quantity: req.body.quantity };
  orders.push(order);
  res.status(201).json(order);
});

app.listen(3000, () => {
  console.log("Bakery orders on port 3000");
});
=== solution
import express from "express";

const app = express();
app.use(express.json());

const orders = [];

function validateOrder(body) {
  const { item, quantity } = body;
  if (typeof item !== "string" || item.trim() === "") {
    return "item is required";
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 12) {
    return "quantity must be a whole number from 1 to 12";
  }
  return null;
}

app.post("/orders", (req, res) => {
  const error = validateOrder(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  const order = { id: orders.length + 1, item: req.body.item, quantity: req.body.quantity };
  orders.push(order);
  res.status(201).json(order);
});

app.listen(3000, () => {
  console.log("Bakery orders on port 3000");
});
=== tests
expr | validateOrder returns the right messages | validateOrder({ item: "Croissant", quantity: 3 }) === null && validateOrder({ quantity: 2 }) === "item is required" && validateOrder({ item: "Bagel", quantity: 2.5 }) === "quantity must be a whole number from 1 to 12"
expr | A missing item gets 400 | (async () => { const r = await $req("POST", "/orders", { body: { item: "  ", quantity: 2 } }); return r.status === 400 && r.json().error === "item is required"; })()
expr | Too many items gets 400 | (async () => { const r = await $req("POST", "/orders", { body: { item: "Scone", quantity: 20 } }); return r.status === 400 && r.json().error === "quantity must be a whole number from 1 to 12"; })()
expr | A valid order gets 201 | (async () => { const r = await $req("POST", "/orders", { body: { item: "Croissant", quantity: 6 } }); return r.status === 201 && r.json().item === "Croissant" && r.json().quantity === 6; })()
