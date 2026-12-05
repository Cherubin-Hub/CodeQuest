---
title: Step 4: The Summary
kind: theory_practice
xp: 15
---
=== theory
Last step! The shelter manager wants a quick summary at the top of the board: how many pets are still waiting for a home?

You don't need to store that number anywhere. **Calculate** it from the data each time the component renders: `filter` the pets that aren't adopted and read the `length`. If the data changes, the summary stays correct by itself. And when every pet is adopted, celebrate with a special message instead.
=== task
1. Create a `Summary` component that receives a `pets` prop (the array) and returns a `<p className="summary">`:
   - normally with the text `N of T pets still need a home`, where N is the number of pets that are **not** adopted and T is the total number of pets
   - if every pet is adopted (N is 0), with the text `Every pet has a home!`
2. In `App`, render `<Summary pets={pets} />` between the `<h1>` and the `<ul>`.

Use `filter` to count the waiting pets.
=== hint
`const waiting = pets.filter((pet) => !pet.adopted);` then use `waiting.length` and `pets.length`.
=== starter
const pets = [
  { id: 1, name: "Biscuit", species: "Dog", age: 3, adopted: false },
  { id: 2, name: "Waffles", species: "Cat", age: 1, adopted: true },
  { id: 3, name: "Pebble", species: "Turtle", age: 12, adopted: false },
  { id: 4, name: "Clover", species: "Rabbit", age: 2, adopted: true },
];

function PetCard({ name, species, age, adopted }) {
  return (
    <li className={adopted ? "pet adopted" : "pet"}>
      <h3>{name}</h3>
      <p>
        {species}, age {age}
      </p>
      {adopted && <span>Adopted!</span>}
    </li>
  );
}

// Step 4: create a Summary component here

function App() {
  return (
    <div>
      <h1>Pet Adoption Board</h1>
      <ul>
        {pets.map((pet) => (
          <PetCard
            key={pet.id}
            name={pet.name}
            species={pet.species}
            age={pet.age}
            adopted={pet.adopted}
          />
        ))}
      </ul>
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

function PetCard({ name, species, age, adopted }) {
  return (
    <li className={adopted ? "pet adopted" : "pet"}>
      <h3>{name}</h3>
      <p>
        {species}, age {age}
      </p>
      {adopted && <span>Adopted!</span>}
    </li>
  );
}

function Summary({ pets }) {
  const waiting = pets.filter((pet) => !pet.adopted);

  if (waiting.length === 0) {
    return <p className="summary">Every pet has a home!</p>;
  }

  return (
    <p className="summary">
      {waiting.length} of {pets.length} pets still need a home
    </p>
  );
}

function App() {
  return (
    <div>
      <h1>Pet Adoption Board</h1>
      <Summary pets={pets} />
      <ul>
        {pets.map((pet) => (
          <PetCard
            key={pet.id}
            name={pet.name}
            species={pet.species}
            age={pet.age}
            adopted={pet.adopted}
          />
        ))}
      </ul>
    </div>
  );
}
=== tests
expr | App shows the summary above the list | text(".summary") === "2 of 4 pets still need a home" && $("h1 + .summary + ul") !== null
expr | Counts correctly for other pets | (await render(Summary, { pets: [{ id: 1, name: "Ziggy", species: "Parrot", age: 4, adopted: false }, { id: 2, name: "Fig", species: "Ferret", age: 2, adopted: true }, { id: 3, name: "Tofu", species: "Dog", age: 6, adopted: true }] }), text(".summary") === "1 of 3 pets still need a home")
expr | Celebrates when every pet is adopted | (await render(Summary, { pets: [{ id: 1, name: "Fig", species: "Ferret", age: 2, adopted: true }] }), text(".summary") === "Every pet has a home!")
expr | The pet cards are still there | $$(".pet").length === 4 && $$(".pet.adopted").length === 2
code | Uses filter | /\.filter\(/
