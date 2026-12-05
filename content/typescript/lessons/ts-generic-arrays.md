---
title: Generic Array Helpers
kind: theory_practice
---
=== theory
Generics shine in array helpers. The type parameter can show up in callbacks too, so the callback knows exactly what it receives:

```ts
function mapAll<T, U>(items: T[], change: (item: T) => U): U[] {
  const out: U[] = [];
  for (const item of items) out.push(change(item));
  return out;
}

const lengths = mapAll(["fern", "basil"], (plant) => plant.length);
// plant is a string, lengths is number[]
```

A function can have **several type parameters**, separated by commas: `<T, U>`. Here `T` is the type going in and `U` is the type coming out. TypeScript infers `T` from the array, then infers `U` from what the callback returns.

Short single letters are the convention (`T`, `U`, `K`, `V`, `A`, `B`), but a longer name like `<Item>` is fine too.
=== task
Replace the `any` types with generics:

1. `countWhere<T>(items: T[], test: (item: T) => boolean): number` counts the items for which `test` returns `true`.
2. `pairUp<A, B>(lefts: A[], rights: B[]): [A, B][]` pairs items at the same index into tuples (stopping at the shorter array).

Don't use `any` anywhere. The program should print:
`2`
`[ [ 'Mochi', 3 ], [ 'Rex', 5 ], [ 'Pip', 1 ] ]`
=== hint
Inside `pairUp`, the `pairs` array has the type `[A, B][]`.
=== starter
function countWhere(items: any[], test: (item: any) => boolean): number {
  let count = 0;
  for (const item of items) {
    if (test(item)) count++;
  }
  return count;
}

function pairUp(lefts: any[], rights: any[]): any[] {
  const pairs: any[] = [];
  const length = Math.min(lefts.length, rights.length);
  for (let i = 0; i < length; i++) {
    pairs.push([lefts[i], rights[i]]);
  }
  return pairs;
}

const pets = ["Mochi", "Rex", "Pip"];
const ages = [3, 5, 1];
console.log(countWhere(ages, (age) => age >= 3));
console.log(pairUp(pets, ages));
=== solution
function countWhere<T>(items: T[], test: (item: T) => boolean): number {
  let count = 0;
  for (const item of items) {
    if (test(item)) count++;
  }
  return count;
}

function pairUp<A, B>(lefts: A[], rights: B[]): [A, B][] {
  const pairs: [A, B][] = [];
  const length = Math.min(lefts.length, rights.length);
  for (let i = 0; i < length; i++) {
    pairs.push([lefts[i], rights[i]]);
  }
  return pairs;
}

const pets = ["Mochi", "Rex", "Pip"];
const ages = [3, 5, 1];
console.log(countWhere(ages, (age) => age >= 3));
console.log(pairUp(pets, ages));
=== tests
output | Prints the count and the pairs | 2\n[ [ 'Mochi', 3 ], [ 'Rex', 5 ], [ 'Pip', 1 ] ]
nocode | Doesn't use any | /\bany\b/
expr | countWhere counts matches | countWhere([1, 5, 8], (n) => n > 4) === 2 && countWhere([], () => true) === 0
typeok | pairUp keeps both types | const p: [string, boolean][] = pairUp(["a"], [true]);
typeerror | The callback knows its item type | countWhere(["a", "b"], (s) => s > 2);
