---
title: Removing from an Array
kind: theory_practice
---
=== theory
To take an item out of an array in state, reach for `filter`. It never touches the original: it builds a **new** array with only the items you decide to keep.

```jsx
function removePlant(id) {
  setPlants(plants.filter((plant) => plant.id !== id));
}
```

Read it as "keep every plant whose id is *not* this one". Avoid `splice`: like `push`, it changes the old array in place, and React won't see a change.

Each button needs to know *which* plant it belongs to, so pass the id with an arrow function: `onClick={() => removePlant(plant.id)}`.
=== task
1. Finish `removePlant(id)` so it removes the plant with that `id` using `filter`.
2. When the shelf has no plants left, show a `<p>` with the text `The shelf is empty.` instead of the `<ul>`.
=== hint
`{plants.length === 0 ? <p>The shelf is empty.</p> : <ul>...</ul>}`
=== starter
import { useState } from "react";

const startingPlants = [
  { id: 1, name: "Fern" },
  { id: 2, name: "Cactus" },
  { id: 3, name: "Monstera" },
];

function App() {
  const [plants, setPlants] = useState(startingPlants);

  function removePlant(id) {
    // ...
  }

  return (
    <div>
      <h2>Plant Shelf</h2>
      <ul>
        {plants.map((plant) => (
          <li key={plant.id}>
            <span>{plant.name}</span>
            <button onClick={() => removePlant(plant.id)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
=== solution
import { useState } from "react";

const startingPlants = [
  { id: 1, name: "Fern" },
  { id: 2, name: "Cactus" },
  { id: 3, name: "Monstera" },
];

function App() {
  const [plants, setPlants] = useState(startingPlants);

  function removePlant(id) {
    setPlants(plants.filter((plant) => plant.id !== id));
  }

  return (
    <div>
      <h2>Plant Shelf</h2>
      {plants.length === 0 ? (
        <p>The shelf is empty.</p>
      ) : (
        <ul>
          {plants.map((plant) => (
            <li key={plant.id}>
              <span>{plant.name}</span>
              <button onClick={() => removePlant(plant.id)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
=== tests
expr | Removes the clicked plant | (await click("li:nth-child(2) button"), $$("li").length === 2 && text("li:nth-child(1) span") === "Fern" && text("li:nth-child(2) span") === "Monstera")
expr | Removing the first plant keeps the others | (await click("li:nth-child(1) button"), text("li:nth-child(1) span") === "Cactus")
expr | Empty shelf shows a message | (await click("li button"), await click("li button"), await click("li button"), $("ul") === null && text("p") === "The shelf is empty.")
code | Uses filter | /\.filter\(/
nocode | Doesn't use splice | /\.splice\(/
