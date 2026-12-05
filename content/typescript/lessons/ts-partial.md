---
title: Partial for Updates
kind: theory_practice
---
=== theory
TypeScript ships with **utility types**: generic types that build a new type from an existing one. The first is `Partial<T>`, which makes every property optional:

```ts
type Pet = { name: string; mood: string; energy: number };

type PetChanges = Partial<Pet>;
// { name?: string; mood?: string; energy?: number }
```

It's perfect for update functions, where the caller only passes what changed:

```ts
function updatePet(pet: Pet, changes: Partial<Pet>): Pet {
  return { ...pet, ...changes };
}

updatePet(mochi, { mood: "sleepy" });     // ✓ just one field
updatePet(mochi, { energy: "lots" });     // ✗ energy must be a number
```

The properties are optional, but they're still checked: wrong types and unknown property names are errors. And you never had to write a second, almost identical type by hand.
=== task
`updateSong` should accept just the fields that change, but right now its `changes` parameter requires a whole `Song`, so the calls at the bottom have type errors.

Change the parameter to `changes: Partial<Song>`. The function still returns a new `Song` built with `{ ...song, ...changes }`.

The program should print:
`Neon Rain by Pixel Pilots: volume 8, liked true`
`Original volume: 5`
=== hint
Only the parameter's type changes: `changes: Partial<Song>`.
=== starter
type Song = { title: string; artist: string; volume: number; liked: boolean };

function updateSong(song: Song, changes: Song): Song {
  return { ...song, ...changes };
}

const song: Song = { title: "Neon Rain", artist: "Pixel Pilots", volume: 5, liked: false };
const louder = updateSong(song, { volume: 8 });
const loved = updateSong(louder, { liked: true });

console.log(`${loved.title} by ${loved.artist}: volume ${loved.volume}, liked ${loved.liked}`);
console.log(`Original volume: ${song.volume}`);
=== solution
type Song = { title: string; artist: string; volume: number; liked: boolean };

function updateSong(song: Song, changes: Partial<Song>): Song {
  return { ...song, ...changes };
}

const song: Song = { title: "Neon Rain", artist: "Pixel Pilots", volume: 5, liked: false };
const louder = updateSong(song, { volume: 8 });
const loved = updateSong(louder, { liked: true });

console.log(`${loved.title} by ${loved.artist}: volume ${loved.volume}, liked ${loved.liked}`);
console.log(`Original volume: ${song.volume}`);
=== tests
output | Prints the updated song | Neon Rain by Pixel Pilots: volume 8, liked true\nOriginal volume: 5
code | Uses Partial<Song> | /Partial\s*<\s*Song\s*>/
typeok | An empty update is allowed | updateSong(song, {});
typeerror | Changed values are still type-checked | updateSong(song, { volume: "max" });
typeerror | Unknown fields are rejected | updateSong(song, { tempo: 120 });
