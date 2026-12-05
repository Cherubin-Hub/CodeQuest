---
title: Narrowing with in and Array.isArray
kind: theory_practice
---
=== theory
`typeof` says `"object"` for every object and array, so it can't tell two object types apart. Two other checks can.

**The `in` operator** checks whether a property exists. TypeScript narrows to the members that have it:

```ts
type Sailboat = { name: string; sails: number };
type Rowboat = { name: string; oars: number };

function power(boat: Sailboat | Rowboat): string {
  if ("sails" in boat) {
    return `${boat.sails} sails`; // boat is a Sailboat here
  }
  return `${boat.oars} oars`;    // so this must be a Rowboat
}
```

**`Array.isArray(value)`** separates arrays from everything else:

```ts
function tags(t: string | string[]): string[] {
  return Array.isArray(t) ? t : [t];
}
```

Both checks also work at runtime, because they're plain JavaScript. TypeScript simply understands what they prove.
=== task
Welcome to the Mars base. Fix both functions using narrowing:

- `describeBot(bot: Drone | Rover): string` uses `in` to check for `maxAltitude`. A drone returns `<model> flies up to <maxAltitude> m`, a rover returns `<model> rolls on <wheels> wheels`.
- `crewList(crew: string | string[]): string` uses `Array.isArray`. An array is joined with `", "`, a single name is returned as it is.

The program should print:

`Skylark flies up to 120 m`
`Dusty rolls on 6 wheels`
`Crew: Ada, Kofi, Lin`
`Crew: Rosa`
=== hint
`if ("maxAltitude" in bot) { ... }` and `if (Array.isArray(crew)) { return crew.join(", "); }`.
=== starter
type Drone = { model: string; maxAltitude: number };
type Rover = { model: string; wheels: number };

function describeBot(bot: Drone | Rover): string {
  // Check which kind of bot this is first
  return `${bot.model} flies up to ${bot.maxAltitude} m`;
}

function crewList(crew: string | string[]): string {
  // Check for an array first
  return crew.join(", ");
}

console.log(describeBot({ model: "Skylark", maxAltitude: 120 }));
console.log(describeBot({ model: "Dusty", wheels: 6 }));
console.log(`Crew: ${crewList(["Ada", "Kofi", "Lin"])}`);
console.log(`Crew: ${crewList("Rosa")}`);
=== solution
type Drone = { model: string; maxAltitude: number };
type Rover = { model: string; wheels: number };

function describeBot(bot: Drone | Rover): string {
  if ("maxAltitude" in bot) {
    return `${bot.model} flies up to ${bot.maxAltitude} m`;
  }
  return `${bot.model} rolls on ${bot.wheels} wheels`;
}

function crewList(crew: string | string[]): string {
  if (Array.isArray(crew)) {
    return crew.join(", ");
  }
  return crew;
}

console.log(describeBot({ model: "Skylark", maxAltitude: 120 }));
console.log(describeBot({ model: "Dusty", wheels: 6 }));
console.log(`Crew: ${crewList(["Ada", "Kofi", "Lin"])}`);
console.log(`Crew: ${crewList("Rosa")}`);
=== tests
output | Prints both bots and both crews | Skylark flies up to 120 m\nDusty rolls on 6 wheels\nCrew: Ada, Kofi, Lin\nCrew: Rosa
code | Uses the in operator on bot | /["'](maxAltitude|wheels)["']\s+in\s+bot\b/
code | Uses Array.isArray | /Array\.isArray\(/
expr | Rovers are described correctly | describeBot({ model: "Q", wheels: 4 }) === "Q rolls on 4 wheels"
typeerror | crewList rejects numbers | crewList(42);
