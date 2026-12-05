---
title: Pick and Omit
kind: theory_practice
---
=== theory
Often you need a *slice* of a type. `Pick<T, Keys>` keeps only the listed properties, and `Omit<T, Keys>` keeps everything except them:

```ts
type Spaceship = { id: number; name: string; crew: number; launchCode: string };

type ShipBadge = Pick<Spaceship, "name" | "crew">;
// { name: string; crew: number }

type NewShip = Omit<Spaceship, "id">;
// { name: string; crew: number; launchCode: string }
```

The keys are a literal union of property names, and TypeScript checks them: `Pick<Spaceship, "speed">` is an error because `Spaceship` has no `speed`.

Typical uses: `Pick` for a public view that hides secrets, `Omit` for "everything except the id", since ids are often assigned later. When `Spaceship` gains a property, both derived types stay in sync automatically.
=== task
1. Change `PublicPlayer` to `Pick<Player, "name" | "rank">`.
2. Change `PlayerDraft` to `Omit<Player, "id">`.

`toPublic` and `register` are already written. The program should print:
`{ id: 7, name: 'Zed', rank: 'Gold', pin: '4321' }`
`{ name: 'Zed', rank: 'Gold' }`
=== hint
Several keys are joined with `|`: `"name" | "rank"`.
=== starter
type Player = { id: number; name: string; rank: string; pin: string };

// Fix these two types
type PublicPlayer = Player;
type PlayerDraft = Player;

function toPublic(player: Player): PublicPlayer {
  return { name: player.name, rank: player.rank };
}

function register(draft: PlayerDraft, id: number): Player {
  return { id, ...draft };
}

const draft: PlayerDraft = { name: "Zed", rank: "Gold", pin: "4321" };
const zed = register(draft, 7);
console.log(zed);
console.log(toPublic(zed));
=== solution
type Player = { id: number; name: string; rank: string; pin: string };

type PublicPlayer = Pick<Player, "name" | "rank">;
type PlayerDraft = Omit<Player, "id">;

function toPublic(player: Player): PublicPlayer {
  return { name: player.name, rank: player.rank };
}

function register(draft: PlayerDraft, id: number): Player {
  return { id, ...draft };
}

const draft: PlayerDraft = { name: "Zed", rank: "Gold", pin: "4321" };
const zed = register(draft, 7);
console.log(zed);
console.log(toPublic(zed));
=== tests
output | Prints the player and the public view | { id: 7, name: 'Zed', rank: 'Gold', pin: '4321' }\n{ name: 'Zed', rank: 'Gold' }
code | Uses Pick and Omit on Player | /Pick\s*<\s*Player[\s\S]*Omit\s*<\s*Player|Omit\s*<\s*Player[\s\S]*Pick\s*<\s*Player/
typeerror | PublicPlayer hides the pin | const leak: PublicPlayer = { name: "A", rank: "B", pin: "1" };
typeerror | PlayerDraft has no id | const d: PlayerDraft = { id: 1, name: "A", rank: "B", pin: "1" };
typeok | PlayerDraft keeps the other fields | const d2: PlayerDraft = { name: "A", rank: "B", pin: "1" };
