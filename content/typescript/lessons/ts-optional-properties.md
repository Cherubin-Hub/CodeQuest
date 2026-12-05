---
title: Optional Properties
kind: theory_practice
---
=== theory
Not every object has every detail. Mark a property **optional** with `?` and objects may leave it out:

```ts
type Song = { title: string; artist: string; featuring?: string };

const a: Song = { title: "Glow", artist: "Lumen" };                     // ✓
const b: Song = { title: "Drift", artist: "Lumen", featuring: "Vale" }; // ✓
```

The catch: reading `song.featuring` might give you `undefined`. TypeScript won't let you treat it as a definite string until you check:

```ts
function credits(song: Song): string {
  return song.featuring.toUpperCase(); // ✗ 'song.featuring' is possibly 'undefined'.
}
```

Wrap it in a check like `if (song.featuring) { ... }` and inside that block TypeScript knows it's a real string.
=== task
Not every pet has a nickname, so the second call doesn't type-check.

1. Make `nickname` optional in the `Pet` type.
2. Update `petCard` so it returns `"<name> the <species>, aka <NICKNAME IN CAPITALS>"` when there's a nickname, and just `"<name> the <species>"` when there isn't.

The program should print:
```
Mochi the cat, aka MOCHI-MOO
Rex the dog
```
=== hint
Use `nickname?: string`, then `if (pet.nickname) { return ...; }` before the shorter `return`.
=== starter
type Pet = { name: string; species: string; nickname: string };

function petCard(pet: Pet): string {
  // Only add the nickname when there is one
  return `${pet.name} the ${pet.species}, aka ${pet.nickname.toUpperCase()}`;
}

console.log(petCard({ name: "Mochi", species: "cat", nickname: "Mochi-moo" }));
console.log(petCard({ name: "Rex", species: "dog" }));
=== solution
type Pet = { name: string; species: string; nickname?: string };

function petCard(pet: Pet): string {
  if (pet.nickname) {
    return `${pet.name} the ${pet.species}, aka ${pet.nickname.toUpperCase()}`;
  }
  return `${pet.name} the ${pet.species}`;
}

console.log(petCard({ name: "Mochi", species: "cat", nickname: "Mochi-moo" }));
console.log(petCard({ name: "Rex", species: "dog" }));
=== tests
output | Prints both pet cards | Mochi the cat, aka MOCHI-MOO\nRex the dog
code | nickname is optional | /nickname\s*\?\s*:\s*string/
typeok | A pet without a nickname is fine | const pip: Pet = { name: "Pip", species: "parrot" };
typeerror | A nickname must still be a string | const pip: Pet = { name: "Pip", species: "parrot", nickname: 7 };
expr | No nickname gives the short card | petCard({ name: "Pip", species: "parrot" }) === "Pip the parrot"
