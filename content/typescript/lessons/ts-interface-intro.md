---
title: Meet Interfaces
kind: theory_practice
---
=== theory
An **interface** is another way to name an object shape. It looks a lot like a type alias, minus the `=`:

```ts
interface Plushie {
  name: string;
  color: string;
  squeaks: boolean;
}

const bunny: Plushie = { name: "Clover", color: "pink", squeaks: true };
const bear: Plushie = { name: "Toffee", color: "brown" }; // ✗ Property 'squeaks' is missing
```

Everything you learned about object types still applies: missing or extra properties are errors, and you can use `?` and `readonly` inside an interface.

So which should you pick, `interface` or `type`? For object shapes, both work and plenty of teams use either. A handy rule: use `interface` for object shapes you'll build on (you'll see why in the next lesson), and `type` for everything else, like `type Score = number`. The compiler checks them the same way.
=== task
Declare an `interface Pet` with three properties: `name` (`string`), `species` (`string`) and `age` (`number`).

Then annotate the parameter of `describePet` as `Pet` and give the function a `string` return type. The program should print:

`Mochi the cat is 2 years old`
`Biscuit the rabbit is 4 years old`
=== hint
`interface Pet { name: string; species: string; age: number; }`, then `function describePet(pet: Pet): string`.
=== starter
// Declare the Pet interface here


function describePet(pet) {
  return `${pet.name} the ${pet.species} is ${pet.age} years old`;
}

console.log(describePet({ name: "Mochi", species: "cat", age: 2 }));
console.log(describePet({ name: "Biscuit", species: "rabbit", age: 4 }));
=== solution
interface Pet {
  name: string;
  species: string;
  age: number;
}

function describePet(pet: Pet): string {
  return `${pet.name} the ${pet.species} is ${pet.age} years old`;
}

console.log(describePet({ name: "Mochi", species: "cat", age: 2 }));
console.log(describePet({ name: "Biscuit", species: "rabbit", age: 4 }));
=== tests
output | Prints both pets | Mochi the cat is 2 years old\nBiscuit the rabbit is 4 years old
code | Declares an interface named Pet | /interface\s+Pet\b/
typeok | A full pet fits the interface | const rex: Pet = { name: "Rex", species: "dog", age: 3 };
typeerror | A pet without an age is rejected | describePet({ name: "Pip", species: "parrot" });
typeerror | age must be a number | const bad: Pet = { name: "Pip", species: "parrot", age: "old" };
