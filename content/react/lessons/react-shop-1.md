---
title: Step 1: The Snack Shelf
kind: theory_practice
xp: 15
---
=== theory
Welcome to your new job at the **Snack Shop**! Over the next five steps you'll build a little store: a product shelf, a cart with quantities, totals, and a checkout.

The snacks live in an array of objects. Prices are numbers, so to show them as money use `toFixed(2)`, which always gives two decimals:

```jsx
const price = 3.5;
<p>${price.toFixed(2)}</p> // shows $3.50
```

The `$` before `{` is just a normal character in JSX; only the part inside `{}` is JavaScript.
=== task
1. Finish `ProductCard({ snack })` so it returns an `<li className="product">` with an `<h3>` holding the snack's name and a `<p>` with its price as money (e.g. `$2.50`).
2. In `App`, map over `snacks` inside the `<ul className="products">` and render a `ProductCard` for each one, with `key={snack.id}`.
=== hint
`{snacks.map((snack) => <ProductCard key={snack.id} snack={snack} />)}`
=== starter
const snacks = [
  { id: 1, name: "Pretzel", price: 2.5 },
  { id: 2, name: "Nachos", price: 4 },
  { id: 3, name: "Lemonade", price: 1.75 },
];

function ProductCard({ snack }) {
  // Return an <li className="product"> with an <h3> and a <p>
  return null;
}

function App() {
  return (
    <div>
      <h1>Snack Shop</h1>
      <ul className="products">
        {/* Render a ProductCard for each snack */}
      </ul>
    </div>
  );
}
=== solution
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
=== tests
expr | Shows three products | $$("li.product").length === 3 && text("li.product h3") === "Pretzel"
expr | Prices have two decimals | text("li.product:nth-child(2) p") === "$4.00" && text("li.product:nth-child(3) p") === "$1.75"
expr | ProductCard uses its snack prop | (await render(ProductCard, { snack: { id: 9, name: "Churro", price: 3.2 } }), text("h3") === "Churro" && text("p") === "$3.20")
code | Uses keys | /key=\{/
