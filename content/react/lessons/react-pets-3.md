---
title: Step 3: Adopted!
kind: theory_practice
xp: 15
---
=== theory
Good news: some pets have already found a home! Visitors should spot them at a glance.

The data already has an `adopted` flag. Pass it to `PetCard` and use what you learned about conditional rendering: a ternary to switch the card's `className`, and `&&` to show a badge only for adopted pets. Pets still waiting get no badge at all.
=== task
1. Pass the pet's `adopted` value to `PetCard` as an `adopted` prop.
2. In `PetCard`:
   - the `<li>` gets `className` `pet adopted` when `adopted` is true, and just `pet` otherwise
   - after the `<p>`, show a `<span>` with the text `Adopted!` **only** when `adopted` is true
=== hint
`className={adopted ? "pet adopted" : "pet"}` and `{adopted && <span>Adopted!</span>}`
=== starter
const pets = [
  { id: 1, name: "Biscuit", species: "Dog", age: 3, adopted: false },
  { id: 2, name: "Waffles", species: "Cat", age: 1, adopted: true },
  { id: 3, name: "Pebble", species: "Turtle", age: 12, adopted: false },
  { id: 4, name: "Clover", species: "Rabbit", age: 2, adopted: true },
];

// Step 3: accept an adopted prop and mark adopted pets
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
=== tests
expr | An adopted pet gets the adopted class and badge | (await render(PetCard, { name: "Nugget", species: "Hamster", age: 1, adopted: true }), $("li").className === "pet adopted" && text("span") === "Adopted!")
expr | A waiting pet has no badge | (await render(PetCard, { name: "Nugget", species: "Hamster", age: 1, adopted: false }), $("li").className === "pet" && $("span") === null)
expr | App marks exactly two adopted pets | $$(".pet").length === 4 && $$(".pet.adopted").length === 2 && $$("span").length === 2
expr | The right pets are marked | text($$(".pet")[1].querySelector("h3")) === "Waffles" && $$(".pet")[1].classList.contains("adopted") && !$$(".pet")[0].classList.contains("adopted")
