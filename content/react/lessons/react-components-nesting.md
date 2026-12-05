---
title: Nesting Components
kind: theory_practice
---
=== theory
Components can use other components, not just `App`. That's called **composition**, and it lets you build a whole page out of small pieces, like LEGO.

```jsx
function Ingredient() {
  return <li>2 eggs</li>;
}

function IngredientList() {
  return (
    <ul>
      <Ingredient />
    </ul>
  );
}

function RecipeCard() {
  return (
    <div>
      <h2>Pancakes</h2>
      <IngredientList />
    </div>
  );
}

function App() {
  return <RecipeCard />;
}
```

This forms a **component tree**: `App` renders `RecipeCard`, which renders `IngredientList`, which renders `Ingredient`. Each piece only worries about its own small job.

When you change `Ingredient`, every place that uses it updates, and the Preview still shows plain HTML: a heading with a list underneath.
=== task
Build a small tree for a sneaker shop:

1. `ShoeName` returns an `<h3>` with the text `Cloud Runner`
2. `ShoePrice` returns a `<p>` with the text `$89`
3. `ShoeCard` returns a `<div>` with `className` `shoe-card` that renders `<ShoeName />` and then `<ShoePrice />`
4. `App` returns a `<main>` that contains an `<h2>` with the text `Sneaker Shop` followed by `<ShoeCard />`
=== hint
`ShoeCard` uses the two small components; `App` only needs to use `ShoeCard`.
=== starter
function ShoeName() {
  return <h3>Cloud Runner</h3>;
}

// Add ShoePrice and ShoeCard here

function App() {
  return (
    <main>
      <h2>Sneaker Shop</h2>
      <ShoeName />
    </main>
  );
}
=== solution
function ShoeName() {
  return <h3>Cloud Runner</h3>;
}

function ShoePrice() {
  return <p>$89</p>;
}

function ShoeCard() {
  return (
    <div className="shoe-card">
      <ShoeName />
      <ShoePrice />
    </div>
  );
}

function App() {
  return (
    <main>
      <h2>Sneaker Shop</h2>
      <ShoeCard />
    </main>
  );
}
=== tests
expr | ShoePrice shows the price | typeof ShoePrice === "function" && (await render(ShoePrice), text("p") === "$89")
expr | ShoeCard holds the name and price | typeof ShoeCard === "function" && (await render(ShoeCard), $("div.shoe-card > h3") !== null && text("h3") === "Cloud Runner" && text("div.shoe-card > p") === "$89")
code | ShoeCard uses the small components | /function ShoeCard[\s\S]*<ShoeName\s*\/>[\s\S]*<ShoePrice\s*\/>/
expr | App shows the shop heading and the card | text("main > h2") === "Sneaker Shop" && $("main > div.shoe-card") !== null
