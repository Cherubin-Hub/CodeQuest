---
title: Type Assertions
kind: theory_practice
---
=== theory
Sometimes you know more than the compiler. Data parsed from text, for example, comes back as `any` or `unknown`, even though you know its shape. A **type assertion** with `as` tells TypeScript "treat this value as this type":

```ts
interface Weather {
  city: string;
  tempC: number;
}

const raw: unknown = JSON.parse('{"city":"Oslo","tempC":-3}');
const today = raw as Weather;
console.log(today.tempC); // allowed: today is a Weather now
```

Careful: `as` **checks nothing and converts nothing** at runtime. It's a promise you make, and the compiler believes you. If the data actually had `temp` instead of `tempC`, `today.tempC` would quietly be `undefined`.

TypeScript does stop obviously impossible assertions like `"hot" as number`. But you can force anything with a double hop, `"hot" as unknown as number`, which is a lie the compiler can't catch. Use `as` sparingly, only when you're sure, and prefer narrowing whenever you can check the value instead.
=== task
The save data is parsed into an `unknown` value.

- Write an `interface SaveFile` with `name: string` and `coins: number`.
- Create `const save = saved as SaveFile;`.

The program should print `Pixel has 120 coins`.
=== hint
Put the interface above the `console.log`, then add `const save = saved as SaveFile;` on the line before it.
=== starter
const saved: unknown = JSON.parse('{"name":"Pixel","coins":120}');

// Describe the save file and assert its type here

console.log(`${save.name} has ${save.coins} coins`);
=== solution
const saved: unknown = JSON.parse('{"name":"Pixel","coins":120}');

interface SaveFile {
  name: string;
  coins: number;
}

const save = saved as SaveFile;

console.log(`${save.name} has ${save.coins} coins`);
=== tests
output | Prints the save file | Pixel has 120 coins
code | Asserts the value as a SaveFile | /saved\s+as\s+SaveFile\b/
typeok | coins is a number | const total: number = save.coins + 10;
typeerror | coins is not a string | const label: string = save.coins;
typeerror | SaveFile has no level field | console.log(save.level);
