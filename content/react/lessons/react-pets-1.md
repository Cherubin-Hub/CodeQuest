---
title: Step 1: Meet the Pets
kind: theory_practice
xp: 15
---
=== theory
Welcome to your first React project! The local animal shelter wants a **Pet Adoption Board**: a page listing every pet looking for a family.

Over four steps you'll grow one small app. The data is ready: an array called `pets`, where every pet has an `id`, `name`, `species`, `age` and `adopted` flag.

```jsx
{ id: 1, name: "Biscuit", species: "Dog", age: 3, adopted: false }
```

First, just get every pet on the screen with `map`. Keep an eye on the Preview as the board comes to life.
=== task
In `App`, below the `<h1>Pet Adoption Board</h1>` heading, add a `<ul>` with one `<li>` per pet.

Each `<li>` shows the text `Name the Species`, for example `Biscuit the Dog`. Use `pets.map(...)` and the pet's `id` as the key.
=== hint
`<li key={pet.id}>{pet.name} the {pet.species}</li>`
=== starter
const pets = [
  { id: 1, name: "Biscuit", species: "Dog", age: 3, adopted: false },
  { id: 2, name: "Waffles", species: "Cat", age: 1, adopted: true },
  { id: 3, name: "Pebble", species: "Turtle", age: 12, adopted: false },
  { id: 4, name: "Clover", species: "Rabbit", age: 2, adopted: true },
];

function App() {
  return (
    <div>
      <h1>Pet Adoption Board</h1>
      {/* Step 1: list every pet here */}
    </div>
  );
}
=== solution
const pets = [
  { id: 1, name: "Biscuit", species: "Dog", age: 3, adopted: false },
  { id: 2, name: "Waffles", species: "Cat", age: 1, adopted: true },
  { id: 3, name: "Pebble", species: "Turtle", age: 12, adopted: false },
  { id: 4, name: "Clover", species: "Rabbit", age: 2, adopted: true },
];

function App() {
  return (
    <div>
      <h1>Pet Adoption Board</h1>
      <ul>
        {pets.map((pet) => (
          <li key={pet.id}>
            {pet.name} the {pet.species}
          </li>
        ))}
      </ul>
    </div>
  );
}
=== tests
expr | Shows the heading | text("h1") === "Pet Adoption Board"
expr | Lists all four pets | $$("ul > li").length === 4 && text("li:nth-child(1)") === "Biscuit the Dog" && text("li:nth-child(3)") === "Pebble the Turtle"
expr | The list follows the data | (pets.push({ id: 5, name: "Ziggy", species: "Parrot", age: 4, adopted: false }), await render(App), pets.pop(), $$("li").length === 5 && text("li:nth-child(5)") === "Ziggy the Parrot")
code | Uses map with a key | /\.map\([\s\S]*key=\{/
