---
title: Step 3: Quantities
kind: theory_practice
xp: 15
---
=== theory
Hungry customers want *two* pretzels. Time to upgrade the cart: instead of ids, store objects like `{ id: 1, qty: 2 }`.

Changing a quantity means building a **new** array where one item is replaced, which is exactly what `map` is for. Never write `item.qty++`: that mutates state behind React's back.

```jsx
setCart(cart.map((item) =>
  item.id === id ? { ...item, qty: item.qty + 1 } : item
));
```

To drop items whose quantity reaches 0, chain a `filter` after the `map`.
=== task
Change the cart to hold `{ id, qty }` objects:

1. `increase(id)` adds 1 to that item's `qty` (with `map` and spread).
2. `decrease(id)` subtracts 1 and **removes** the item when its `qty` reaches 0 (`map`, then `filter`).
3. `addToCart(id)`: if the snack is already in the cart, call `increase(id)`; otherwise add `{ id, qty: 1 }` to the end. (`cart.some((item) => item.id === id)` tells you whether it's there.)
4. Each cart `<li>` (key `item.id`) contains: a `<span className="item">` with `<name> x <qty>` (e.g. `Nachos x 2`), a `<button className="minus">` with text `-` and a `<button className="plus">` with text `+`.
=== hint
In the cart list: `const snack = getSnack(item.id);` then render `{snack.name} x {item.qty}` inside the span.
=== starter
import { useState } from "react";

const snacks = [
  { id: 1, name: "Pretzel", price: 2.5 },
  { id: 2, name: "Nachos", price: 4 },
  { id: 3, name: "Lemonade", price: 1.75 },
];

function getSnack(id) {
  return snacks.find((s) => s.id === id);
}

function ProductCard({ snack, onAdd }) {
  return (
    <li className="product">
      <h3>{snack.name}</h3>
      <p>${snack.price.toFixed(2)}</p>
      <button onClick={() => onAdd(snack.id)}>Add to cart</button>
    </li>
  );
}

function App() {
  const [cart, setCart] = useState([]);

  // Step 3: store { id, qty } objects, add increase/decrease and +/- buttons
  function addToCart(id) {
    if (!cart.includes(id)) {
      setCart([...cart, id]);
    }
  }

  return (
    <div>
      <h1>Snack Shop</h1>
      <ul className="products">
        {snacks.map((snack) => (
          <ProductCard key={snack.id} snack={snack} onAdd={addToCart} />
        ))}
      </ul>
      <h2>Cart</h2>
      {cart.length === 0 ? (
        <p className="empty">Your cart is empty.</p>
      ) : (
        <ul className="cart">
          {cart.map((id) => (
            <li key={id}>{getSnack(id).name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
=== solution
import { useState } from "react";

const snacks = [
  { id: 1, name: "Pretzel", price: 2.5 },
  { id: 2, name: "Nachos", price: 4 },
  { id: 3, name: "Lemonade", price: 1.75 },
];

function getSnack(id) {
  return snacks.find((s) => s.id === id);
}

function ProductCard({ snack, onAdd }) {
  return (
    <li className="product">
      <h3>{snack.name}</h3>
      <p>${snack.price.toFixed(2)}</p>
      <button onClick={() => onAdd(snack.id)}>Add to cart</button>
    </li>
  );
}

function App() {
  const [cart, setCart] = useState([]);

  function increase(id) {
    setCart(cart.map((item) => (item.id === id ? { ...item, qty: item.qty + 1 } : item)));
  }

  function decrease(id) {
    setCart(
      cart
        .map((item) => (item.id === id ? { ...item, qty: item.qty - 1 } : item))
        .filter((item) => item.qty > 0)
    );
  }

  function addToCart(id) {
    if (cart.some((item) => item.id === id)) {
      increase(id);
    } else {
      setCart([...cart, { id, qty: 1 }]);
    }
  }

  return (
    <div>
      <h1>Snack Shop</h1>
      <ul className="products">
        {snacks.map((snack) => (
          <ProductCard key={snack.id} snack={snack} onAdd={addToCart} />
        ))}
      </ul>
      <h2>Cart</h2>
      {cart.length === 0 ? (
        <p className="empty">Your cart is empty.</p>
      ) : (
        <ul className="cart">
          {cart.map((item) => (
            <li key={item.id}>
              <span className="item">
                {getSnack(item.id).name} x {item.qty}
              </span>
              <button className="minus" onClick={() => decrease(item.id)}>-</button>
              <button className="plus" onClick={() => increase(item.id)}>+</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
=== tests
expr | Adding twice raises the quantity | (await click("li.product:nth-child(2) button"), await click("li.product:nth-child(2) button"), $$(".cart li").length === 1 && text(".cart .item") === "Nachos x 2")
expr | The + button adds one | (await click("li.product:nth-child(1) button"), await click(".cart .plus"), await click(".cart .plus"), text(".cart .item") === "Pretzel x 3")
expr | The - button removes the item at 0 | (await click("li.product:nth-child(3) button"), await click(".cart .plus"), await click(".cart .minus"), text(".cart .item") === "Lemonade x 1") && (await click(".cart .minus"), $(".cart li") === null && text(".empty") === "Your cart is empty.")
expr | Different snacks get their own lines | (await click("li.product:nth-child(1) button"), await click("li.product:nth-child(3) button"), text(".cart li:nth-child(2) .item") === "Lemonade x 1" && $$(".cart li").length === 2)
nocode | Doesn't mutate qty directly | /\.qty\s*(\+\+|--|\+=|-=)/
