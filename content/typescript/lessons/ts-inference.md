---
title: Letting TypeScript Infer
kind: theory_practice
---
=== theory
You don't have to annotate everything. When you give a variable a value, TypeScript **infers** its type from that value:

```ts
let lives = 3;        // TypeScript treats this as a number
const hero = "Kael";  // and this as a string
lives = "three";      // ✗ Type 'string' is not assignable to type 'number'.
```

Inference is just as strict as an annotation: `lives` is a `number` forever, even though you never wrote `: number`. Most TypeScript code relies on it, so skip annotations when the value already makes the type obvious.

The exception is a variable you declare **without** a value. TypeScript has nothing to infer from, so it won't protect it. Give it a type up front:

```ts
let winner: string;
winner = "Kael";  // ✓
winner = 7;       // ✗ caught
```
=== task
The weather report declares `forecast` without a value, so nothing stops it from holding the wrong kind of data. Annotate it as a `string` (still with no value: `let forecast: string;`).

Leave `city` and `temperature` without annotations; their values already give TypeScript the types. The program should print `Lisbon: 21°C, sunny`.
=== hint
Write the type straight after the name: `let forecast: string;`.
=== starter
let city = "Lisbon";
let temperature = 21;

// Give forecast a type (it has no value yet)
let forecast;

if (temperature > 20) {
  forecast = "sunny";
} else {
  forecast = "cloudy";
}

console.log(`${city}: ${temperature}°C, ${forecast}`);
=== solution
let city = "Lisbon";
let temperature = 21;

let forecast: string;

if (temperature > 20) {
  forecast = "sunny";
} else {
  forecast = "cloudy";
}

console.log(`${city}: ${temperature}°C, ${forecast}`);
=== tests
output | Prints the report | Lisbon: 21°C, sunny
code | forecast is annotated as a string | /let\s+forecast\s*:\s*string\s*;/
nocode | city and temperature are left to inference | /(city|temperature)\s*:\s*(string|number)/
typeerror | forecast can't hold a number | forecast = 42;
typeerror | temperature was inferred as a number | temperature = "warm";
