---
title: Record
kind: theory_practice
---
=== theory
`Record<Keys, Value>` describes an object whose keys are `Keys` and whose values are all `Value`. With a literal union for the keys, every key is **required**:

```ts
type Planet = "mercury" | "venus" | "mars";

const dayLength: Record<Planet, number> = {
  mercury: 4223,
  venus: 2802,
  // ✗ Property 'mars' is missing
};
```

Forget a planet and TypeScript tells you; add an extra one and it complains too. Reading `dayLength[planet]` with a `Planet` always gives a `number`.

With `string` keys, `Record<string, number>` works like the index signature `{ [key: string]: number }` you saw earlier, just shorter to write.

Records are great for lookup tables and counters: one entry per option, nothing missing, nothing extra.
=== task
1. Fix `mealsPerDay`: it's a `Record<Pet, number>`, but it's missing `parrot`. Give the parrot `4` meals.
2. Write `countPets(pets: Pet[]): Record<Pet, number>` that counts how often each pet appears. Start every count at `0`.

The program should print:
`A dog eats 14 meals a week`
`{ cat: 2, dog: 0, parrot: 1 }`
=== hint
Start with `const counts: Record<Pet, number> = { cat: 0, dog: 0, parrot: 0 };`, then do `counts[pet]++` for each pet.
=== starter
type Pet = "cat" | "dog" | "parrot";

const mealsPerDay: Record<Pet, number> = { cat: 3, dog: 2 };

function weeklyMeals(pet: Pet): number {
  return mealsPerDay[pet] * 7;
}

// Write countPets here

console.log(`A dog eats ${weeklyMeals("dog")} meals a week`);
console.log(countPets(["cat", "parrot", "cat"]));
=== solution
type Pet = "cat" | "dog" | "parrot";

const mealsPerDay: Record<Pet, number> = { cat: 3, dog: 2, parrot: 4 };

function weeklyMeals(pet: Pet): number {
  return mealsPerDay[pet] * 7;
}

function countPets(pets: Pet[]): Record<Pet, number> {
  const counts: Record<Pet, number> = { cat: 0, dog: 0, parrot: 0 };
  for (const pet of pets) {
    counts[pet]++;
  }
  return counts;
}

console.log(`A dog eats ${weeklyMeals("dog")} meals a week`);
console.log(countPets(["cat", "parrot", "cat"]));
=== tests
output | Prints the meals and the counts | A dog eats 14 meals a week\n{ cat: 2, dog: 0, parrot: 1 }
code | countPets returns Record<Pet, number> | /countPets\s*\([^)]*\)\s*:\s*Record\s*<\s*Pet\s*,\s*number\s*>/
expr | Parrots eat 4 times a day and counts start at 0 | weeklyMeals("parrot") === 28 && countPets([]).cat === 0 && countPets(["dog", "dog"]).dog === 2
typeok | countPets returns a full Record | const c: Record<Pet, number> = countPets(["dog"]);
typeerror | countPets only takes known pets | countPets(["hamster"]);
