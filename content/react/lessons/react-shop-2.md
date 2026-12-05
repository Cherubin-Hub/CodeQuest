---
title: Step 2: Add to Cart
kind: theory_practice
xp: 15
---
=== theory
Customers need a cart! The cart changes over time, so it belongs in **state**. For now, store just the **ids** of the chosen snacks: `[2, 1]` means Nachos and Pretzel.

The cart lives in `App`, but the buttons live in `ProductCard`, so pass a callback prop down. To turn an id back into a snack, use `find`, which returns the first item that matches:

```jsx
const snack = snacks.find((s) => s.id === 2); // the Nachos object
```
=== task
1. In `App`, add a `cart` state that starts as `[]`, and an `addToCart(id)` function that adds the id to the cart (with spread), but **only if it isn't already in the cart** (use `includes`).
2. Give `ProductCard` an `onAdd` prop. Inside the `<li>`, after the price, add a `<button>` with the text `Add to cart` that calls `onAdd(snack.id)`.
3. Below the products, add an `<h2>` with the text `Cart`. Then, if the cart is empty, show `<p className="empty">Your cart is empty.</p>`; otherwise show a `<ul className="cart">` with one `<li>` per id containing just the snack's name (use `key={id}`).
=== hint
`{cart.length === 0 ? <p className="empty">...</p> : <ul className="cart">{cart.map((id) => <li key={id}>{snacks.find((s) => s.id === id).name}</li>)}</ul>}`
=== starter
const snacks = [
  { id: 1, name: "Pretzel", price: 2.5 },
  { id: 2, name: "Nachos", price: 4 },
  { id: 3, name: "Lemonade", price: 1.75 },
];

function ProductCard({ snack }) {
  return (
    <li className="product">
      <h3>{snack.name}</h3>
      <p>${snack.price.toFixed(2)}</p>
    </li>
  );
}

function App() {
  // Step 2: add cart state, an Add to cart button and the cart list
  return (
    <div>
      <h1>Snack Shop</h1>
      <ul className="products">
        {snacks.map((snack) => (
          <ProductCard key={snack.id} snack={snack} />
        ))}
      </ul>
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
=== tests
expr | Cart starts empty | text("h2") === "Cart" && text(".empty") === "Your cart is empty." && $(".cart") === null
expr | Adding shows the snack in the cart | (await click("li.product:nth-child(2) button"), $$(".cart li").length === 1 && text(".cart li") === "Nachos" && $(".empty") === null)
expr | Keeps the order and skips duplicates | (await click("li.product:nth-child(1) button"), await click("li.product:nth-child(3) button"), await click("li.product:nth-child(1) button"), $$(".cart li").length === 2 && text(".cart li:nth-child(1)") === "Pretzel" && text(".cart li:nth-child(2)") === "Lemonade")
code | Passes an onAdd callback | /onAdd=\{/
