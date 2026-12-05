---
title: Lists of Components
kind: theory_practice
---
=== theory
List items are often more than one line of text. When each item needs a little layout, put that layout in its own component and `map` the data into that component:

```jsx
const planets = [
  { id: 1, name: "Mars", moons: 2 },
  { id: 2, name: "Jupiter", moons: 95 },
];

function PlanetRow({ name, moons }) {
  return <p>{name} has {moons} moons</p>;
}

function App() {
  return (
    <div>
      {planets.map((planet) => (
        <PlanetRow key={planet.id} name={planet.name} moons={planet.moons} />
      ))}
    </div>
  );
}
```

Each object's fields become props. The `key` goes on the component tag inside `map`, not inside `PlanetRow`.

This split keeps things tidy: `PlanetRow` only knows how to draw *one* planet, and `App` decides *which* planets to draw.
=== task
The `RecipeCard` component is ready: it shows one recipe as a `<div className="recipe">` with an `<h3>` name and a `<p>` like `20 min`.

In `App`, below the `<h2>Recipe Box</h2>` heading, use `recipes.map(...)` to render one `<RecipeCard />` per recipe. Pass `name` and `minutes` as props and use the recipe's `id` as the `key`.
=== hint
`{recipes.map((recipe) => <RecipeCard key={recipe.id} name={recipe.name} minutes={recipe.minutes} />)}`
=== starter
const recipes = [
  { id: 1, name: "Fluffy Pancakes", minutes: 20 },
  { id: 2, name: "Tomato Soup", minutes: 35 },
  { id: 3, name: "Berry Smoothie", minutes: 5 },
];

function RecipeCard({ name, minutes }) {
  return (
    <div className="recipe">
      <h3>{name}</h3>
      <p>{minutes} min</p>
    </div>
  );
}

function App() {
  return (
    <div>
      <h2>Recipe Box</h2>
      {/* Render a RecipeCard for each recipe */}
    </div>
  );
}
=== solution
const recipes = [
  { id: 1, name: "Fluffy Pancakes", minutes: 20 },
  { id: 2, name: "Tomato Soup", minutes: 35 },
  { id: 3, name: "Berry Smoothie", minutes: 5 },
];

function RecipeCard({ name, minutes }) {
  return (
    <div className="recipe">
      <h3>{name}</h3>
      <p>{minutes} min</p>
    </div>
  );
}

function App() {
  return (
    <div>
      <h2>Recipe Box</h2>
      {recipes.map((recipe) => (
        <RecipeCard key={recipe.id} name={recipe.name} minutes={recipe.minutes} />
      ))}
    </div>
  );
}
=== tests
expr | App shows three recipe cards | $$(".recipe").length === 3
expr | Cards show the right name and time | text($$(".recipe h3")[1]) === "Tomato Soup" && text($$(".recipe p")[2]) === "5 min"
expr | The list follows the data | (recipes.push({ id: 4, name: "Garlic Toast", minutes: 10 }), await render(App), recipes.pop(), $$(".recipe").length === 4 && text($$(".recipe h3")[3]) === "Garlic Toast")
code | Uses map with RecipeCard | /\.map\([\s\S]*<RecipeCard\b/
code | Uses the id as the key | /key=\{\s*\w+\.id\s*\}/
