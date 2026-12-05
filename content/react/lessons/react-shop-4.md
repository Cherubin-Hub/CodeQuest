---
title: Step 4: Totals
kind: theory_practice
xp: 15
---
=== theory
The cashier needs a total. Should it be another piece of state? **No!** The total can always be calculated from the cart, so compute it during render. Then it can never get out of sync.

```jsx
let itemCount = 0;
for (const item of cart) {
  itemCount += item.qty;
}
```

Every time the cart changes, `App` re-renders and the numbers are recalculated for free. Format money with `toFixed(2)`, so `6.5` shows as `$6.50`.
=== task
Below the cart, add two paragraphs computed from `cart` (do not store them in state):

1. `<p className="count">` with `Items: <total quantity>`, e.g. `Items: 3`.
2. `<p className="total">` with `Total: $<sum of price x qty>` using `toFixed(2)`, e.g. `Total: $6.75`.

With an empty cart they show `Items: 0` and `Total: $0.00`.
=== hint
Loop over the cart once: add `item.qty` to the count and `getSnack(item.id).price * item.qty` to the total.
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

  // Step 4: compute the item count and the total here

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

  let itemCount = 0;
  let total = 0;
  for (const item of cart) {
    itemCount += item.qty;
    total += getSnack(item.id).price * item.qty;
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
      <p className="count">Items: {itemCount}</p>
      <p className="total">Total: ${total.toFixed(2)}</p>
    </div>
  );
}
=== tests
expr | Empty cart shows zeros | text(".count") === "Items: 0" && text(".total") === "Total: $0.00"
expr | Totals add up price x quantity | (await click("li.product:nth-child(1) button"), await click("li.product:nth-child(1) button"), await click("li.product:nth-child(3) button"), text(".count") === "Items: 3" && text(".total") === "Total: $6.75")
expr | Totals update when quantities drop | (await click("li.product:nth-child(2) button"), await click(".cart .plus"), text(".total") === "Total: $8.00") && (await click(".cart .minus"), await click(".cart .minus"), text(".total") === "Total: $0.00" && text(".count") === "Items: 0")
code | Formats with toFixed(2) | /total[\s\S]*toFixed\(2\)/
nocode | Doesn't keep totals in state | /set(Total|ItemCount|Count)\b/
