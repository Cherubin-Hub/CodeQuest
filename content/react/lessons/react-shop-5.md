---
title: Step 5: Checkout
kind: theory_practice
xp: 15
---
=== theory
Last step: let customers pay and go! A checkout is a small controlled form. When it's submitted, you update several pieces of state at once:

```jsx
function handleCheckout(e) {
  e.preventDefault();
  setOrderedBy(name); // remember who ordered
  setCart([]);        // empty the cart
  setName("");        // clear the input
}
```

React batches these updates into one re-render. And because the totals are derived from `cart`, they drop back to `$0.00` all by themselves. That's the payoff of not storing duplicates!
=== task
Below the totals, add a checkout:

1. New state: `name` (starts `""`) and `orderedBy` (starts `""`).
2. A `<form className="checkout">` with a controlled `<input id="name" placeholder="Your name" />` and a `<button type="submit">` with the text `Place order`.
3. On submit: call `e.preventDefault()`. If the cart is empty **or** the name is blank (after `trim()`), do nothing else. Otherwise set `orderedBy` to the name, empty the cart and clear the input.
4. When `orderedBy` isn't empty, show `<p className="thanks">Thanks, <name>! Your snacks are on the way.</p>` (e.g. `Thanks, Riley! Your snacks are on the way.`).
=== hint
Start the handler with `e.preventDefault();` and then `if (cart.length === 0 || name.trim() === "") return;`.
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
  // Step 5: add name and orderedBy state, a checkout form and a thank-you message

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
  const [name, setName] = useState("");
  const [orderedBy, setOrderedBy] = useState("");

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

  function handleCheckout(e) {
    e.preventDefault();
    if (cart.length === 0 || name.trim() === "") return;
    setOrderedBy(name);
    setCart([]);
    setName("");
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
      <form className="checkout" onSubmit={handleCheckout}>
        <input
          id="name"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit">Place order</button>
      </form>
      {orderedBy !== "" && (
        <p className="thanks">Thanks, {orderedBy}! Your snacks are on the way.</p>
      )}
    </div>
  );
}
=== tests
expr | No thank-you message at first | $(".thanks") === null && $("form.checkout") !== null
expr | Checkout thanks the customer and empties the cart | (await click("li.product:nth-child(1) button"), await type("#name", "Riley"), (await submit()).defaultPrevented && text(".thanks") === "Thanks, Riley! Your snacks are on the way." && $(".cart") === null && text(".total") === "Total: $0.00")
expr | Clears the name input | (await click("li.product:nth-child(2) button"), await type("#name", "Kai"), await submit(), $("#name").value === "" && text(".thanks") === "Thanks, Kai! Your snacks are on the way.")
expr | Ignores an empty cart or blank name | (await type("#name", "Sam"), await submit(), $(".thanks") === null) && (await click("li.product:nth-child(3) button"), await type("#name", "   "), await submit(), $(".thanks") === null && $$(".cart li").length === 1)
