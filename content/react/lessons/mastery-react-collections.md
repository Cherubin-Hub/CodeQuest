---
title: Mastery Challenge
kind: mastery
---
=== theory
You can now add, remove and update items in state without ever mutating them. Let's put all three together in a **camping trip packing list** that can grow, shrink and count. Pack wisely, explorer!
=== task
Build the packing list in `App`. `items` starts as `startingItems`. Each item renders as an `<li>` containing, in this order:

- `<span className="name">` with the item name,
- `<span className="qty">` with the text `x` followed by the quantity (e.g. `x3`),
- `<button className="plus">` with the text `+` that raises the quantity by 1,
- `<button className="minus">` with the text `-` that lowers the quantity by 1. If the quantity was `1`, the item is **removed** instead.

Below the list there is a `<form>` with an `<input>` and a `<button>` with the text `Pack`. On submit (prevent the default):

- ignore an empty or spaces-only input,
- if an item with exactly that name already exists, raise its quantity by 1,
- otherwise add `{ id: Math.max(0, ...items.map(item => item.id)) + 1, name: <input text>, qty: 1 }` to the end,
- then clear the input.

Never mutate state: no `push`, `splice` or `+=` on items.
=== hint
Use `items.find((item) => item.name === name)` to check if it exists. Write a helper `changeQty(id, amount)` with `map`, and remove with `filter` when the quantity would hit 0.
=== starter
import { useState } from "react";

const startingItems = [
  { id: 1, name: "Tent", qty: 1 },
  { id: 2, name: "Lantern", qty: 3 },
];

function App() {
  const [items, setItems] = useState(startingItems);
  const [name, setName] = useState("");

  // ...

  return (
    <div>
      <h2>Packing List</h2>
      <ul>{/* one <li> per item */}</ul>
      <form>
        <input value={name} onChange={(e) => setName(e.target.value)} />
        <button>Pack</button>
      </form>
    </div>
  );
}
=== solution
import { useState } from "react";

const startingItems = [
  { id: 1, name: "Tent", qty: 1 },
  { id: 2, name: "Lantern", qty: 3 },
];

function App() {
  const [items, setItems] = useState(startingItems);
  const [name, setName] = useState("");

  function changeQty(id, amount) {
    setItems(
      items.map((item) =>
        item.id === id ? { ...item, qty: item.qty + amount } : item,
      ),
    );
  }

  function decrease(item) {
    if (item.qty === 1) {
      setItems(items.filter((i) => i.id !== item.id));
    } else {
      changeQty(item.id, -1);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (name.trim() === "") return;
    const existing = items.find((item) => item.name === name);
    if (existing) {
      changeQty(existing.id, 1);
    } else {
      setItems([
        ...items,
        {
          id: Math.max(0, ...items.map((item) => item.id)) + 1,
          name: name,
          qty: 1,
        },
      ]);
    }
    setName("");
  }

  return (
    <div>
      <h2>Packing List</h2>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <span className="name">{item.name}</span>{" "}
            <span className="qty">x{item.qty}</span>{" "}
            <button className="plus" onClick={() => changeQty(item.id, 1)}>
              +
            </button>
            <button className="minus" onClick={() => decrease(item)}>
              -
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={handleSubmit}>
        <input value={name} onChange={(e) => setName(e.target.value)} />
        <button>Pack</button>
      </form>
    </div>
  );
}
=== tests
expr | Shows each item with its quantity | $$("li").length === 2 && text("li:nth-child(2) .name") === "Lantern" && text("li:nth-child(2) .qty") === "x3"
expr | + and - change the quantity | (await click("li:nth-child(2) .plus"), await click("li:nth-child(2) .plus"), await click("li:nth-child(2) .minus"), text("li:nth-child(2) .qty") === "x4" && text("li:nth-child(1) .qty") === "x1")
expr | - on a single item removes it | (await click("li:nth-child(1) .minus"), $$("li").length === 1 && text("li .name") === "Lantern")
expr | Packing a new item adds it with x1 and clears the input | (await type("input", "Compass"), await submit(), $$("li").length === 3 && text("li:nth-child(3) .name") === "Compass" && text("li:nth-child(3) .qty") === "x1" && $("input").value === "")
expr | Packing an existing item raises its quantity | (await type("input", "Tent"), await submit(), await type("input", " "), await submit(), $$("li").length === 2 && text("li:nth-child(1) .qty") === "x2")
