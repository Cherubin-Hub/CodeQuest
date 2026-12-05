---
title: Intersection Types
kind: theory_practice
---
=== theory
An **intersection** glues types together with `&`. The result has every property from each part:

```ts
type Recipe = { title: string; minutes: number };
type Vegan = { plantBased: true };

type VeganRecipe = Recipe & Vegan;

const curry: VeganRecipe = { title: "Chickpea curry", minutes: 30, plantBased: true };
const toast: VeganRecipe = { title: "Toast", minutes: 5 }; // ✗ Property 'plantBased' is missing
```

Read `A & B` as "an A **and** a B at the same time".

This is close to `extends`, but you don't need to declare a new interface: you combine existing shapes on the spot. That makes intersections handy for mixing small, reusable pieces like `HasId & HasPrice`. It works with interfaces too: if `Recipe` were an interface, `Recipe & Vegan` would be just as fine.

You can use an intersection anywhere a type goes, even directly on a parameter: `function cook(r: Recipe & Vegan)`.
=== task
`Ship` and `Armed` are already declared. Create a type alias `Warship` that is the intersection of `Ship` and `Armed`, then use it as the parameter type of `describeWarship` (return type `string`).

The program should print `Hawk: 4 crew, 2 lasers`.
=== hint
`type Warship = Ship & Armed;` and `function describeWarship(ship: Warship): string`.
=== starter
type Ship = {
  name: string;
  crew: number;
};

type Armed = {
  lasers: number;
};

// Create the Warship type here


function describeWarship(ship) {
  return `${ship.name}: ${ship.crew} crew, ${ship.lasers} lasers`;
}

console.log(describeWarship({ name: "Hawk", crew: 4, lasers: 2 }));
=== solution
type Ship = {
  name: string;
  crew: number;
};

type Armed = {
  lasers: number;
};

type Warship = Ship & Armed;

function describeWarship(ship: Warship): string {
  return `${ship.name}: ${ship.crew} crew, ${ship.lasers} lasers`;
}

console.log(describeWarship({ name: "Hawk", crew: 4, lasers: 2 }));
=== tests
output | Prints the warship | Hawk: 4 crew, 2 lasers
code | Warship is Ship & Armed | /type\s+Warship\s*=\s*(Ship\s*&\s*Armed|Armed\s*&\s*Ship)/
typeok | A warship has all three properties | const w: Warship = { name: "Kite", crew: 2, lasers: 1 };
typeerror | A warship without lasers is rejected | describeWarship({ name: "Kite", crew: 2 });
typeerror | A warship without a name is rejected | describeWarship({ crew: 2, lasers: 1 });
