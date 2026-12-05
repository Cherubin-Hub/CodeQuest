---
title: Step 2: A Card for Every Pet
kind: theory_practice
xp: 15
---
=== theory
One line per pet is a start, but adopters want a few more details. Time to give each pet its own **component**.

A `PetCard` component will draw a single pet from its props. `App` keeps the job of looping over the data and handing each pet's fields to a card. That way, if the shelter later wants a fancier card, you change one small component and every pet gets the update.
=== task
1. Create a `PetCard` component that receives `name`, `species` and `age` props and returns an `<li className="pet">` containing:
   - an `<h3>` with the `name`
   - a `<p>` with `Species, age N`, for example `Dog, age 3`
2. In `App`, replace the plain `<li>` inside `map` with `<PetCard />`, passing the three props and the pet's `id` as the key.
=== hint
`<PetCard key={pet.id} name={pet.name} species={pet.species} age={pet.age} />`
=== starter
const pets = [
  { id: 1, name: "Biscuit", species: "Dog", age: 3, adopted: false },
  { id: 2, name: "Waffles", species: "Cat", age: 1, adopted: true },
  { id: 3, name: "Pebble", species: "Turtle", age: 12, adopted: false },
  { id: 4, name: "Clover", species: "Rabbit", age: 2, adopted: true },
];

// Step 2: create a PetCard component here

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
=== solution
const pets = [
  { id: 1, name: "Biscuit", species: "Dog", age: 3, adopted: false },
  { id: 2, name: "Waffles", species: "Cat", age: 1, adopted: true },
  { id: 3, name: "Pebble", species: "Turtle", age: 12, adopted: false },
  { id: 4, name: "Clover", species: "Rabbit", age: 2, adopted: true },
];

function PetCard({ name, species, age }) {
  return (
    <li className="pet">
      <h3>{name}</h3>
      <p>
        {species}, age {age}
      </p>
    </li>
  );
}

function App() {
  return (
    <div>
      <h1>Pet Adoption Board</h1>
      <ul>
        {pets.map((pet) => (
          <PetCard key={pet.id} name={pet.name} species={pet.species} age={pet.age} />
        ))}
      </ul>
    </div>
  );
}
=== tests
expr | PetCard shows the name | (await render(PetCard, { name: "Nugget", species: "Hamster", age: 1 }), $("li.pet") !== null && text("h3") === "Nugget")
expr | PetCard shows species and age | (await render(PetCard, { name: "Nugget", species: "Hamster", age: 1 }), text("p") === "Hamster, age 1")
expr | App shows four pet cards | $$(".pet").length === 4 && text($$(".pet h3")[2]) === "Pebble" && text($$(".pet p")[0]) === "Dog, age 3"
code | App uses PetCard in map | /\.map\([\s\S]*<PetCard\b/
