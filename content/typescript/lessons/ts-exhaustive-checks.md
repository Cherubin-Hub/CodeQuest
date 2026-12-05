---
title: Exhaustive Checks with never
kind: theory_practice
---
=== theory
What happens when someone adds a new member to a union but forgets to handle it in a `switch`? You can make TypeScript catch that with the **`never`** type: the type of a value that can't exist.

```ts
type Light = { kind: "red" } | { kind: "green" } | { kind: "amber" };

function action(light: Light): string {
  switch (light.kind) {
    case "red":
      return "Stop";
    case "green":
      return "Go";
    default: {
      const missing: never = light; // ✗ Type '{ kind: "amber"; }' is not assignable to type 'never'
      throw new Error("Unhandled light: " + JSON.stringify(missing));
    }
  }
}
```

When every case is handled, nothing is left for `default`, so `light` there is `never` and the assignment is fine. Miss a case and the leftover member can't be assigned to `never`, so you get an error that names exactly what you forgot. Add `case "amber"` and it disappears.
=== task
`Snowy` was just added to the `Weather` union. Finish `forecast`:

1. Add a `case "snowy"` that returns `Snow: <cm> cm, build a snowman`.
2. Add a `default` branch with an exhaustive check: assign `day` to a variable of type `never`, then `throw new Error(...)`.

The program should print:

`Sunny with UV 7, wear sunscreen`
`Rain: 12 mm, bring an umbrella`
`Snow: 30 cm, build a snowman`
=== hint
`default: { const missing: never = day; throw new Error("Unknown weather: " + JSON.stringify(missing)); }`
=== starter
interface Sunny {
  kind: "sunny";
  uv: number;
}

interface Rainy {
  kind: "rainy";
  mm: number;
}

interface Snowy {
  kind: "snowy";
  cm: number;
}

type Weather = Sunny | Rainy | Snowy;

function forecast(day: Weather): string {
  switch (day.kind) {
    case "sunny":
      return `Sunny with UV ${day.uv}, wear sunscreen`;
    case "rainy":
      return `Rain: ${day.mm} mm, bring an umbrella`;
    // Add the snowy case and an exhaustive default
  }
}

const week: Weather[] = [
  { kind: "sunny", uv: 7 },
  { kind: "rainy", mm: 12 },
  { kind: "snowy", cm: 30 },
];

for (const day of week) {
  console.log(forecast(day));
}
=== solution
interface Sunny {
  kind: "sunny";
  uv: number;
}

interface Rainy {
  kind: "rainy";
  mm: number;
}

interface Snowy {
  kind: "snowy";
  cm: number;
}

type Weather = Sunny | Rainy | Snowy;

function forecast(day: Weather): string {
  switch (day.kind) {
    case "sunny":
      return `Sunny with UV ${day.uv}, wear sunscreen`;
    case "rainy":
      return `Rain: ${day.mm} mm, bring an umbrella`;
    case "snowy":
      return `Snow: ${day.cm} cm, build a snowman`;
    default: {
      const missing: never = day;
      throw new Error("Unknown weather: " + JSON.stringify(missing));
    }
  }
}

const week: Weather[] = [
  { kind: "sunny", uv: 7 },
  { kind: "rainy", mm: 12 },
  { kind: "snowy", cm: 30 },
];

for (const day of week) {
  console.log(forecast(day));
}
=== tests
output | Prints the whole forecast | Sunny with UV 7, wear sunscreen\nRain: 12 mm, bring an umbrella\nSnow: 30 cm, build a snowman
code | Has an exhaustive check with never | /:\s*never\s*=\s*day\b/
expr | Snowy days are handled | forecast({ kind: "snowy", cm: 5 }) === "Snow: 5 cm, build a snowman"
typeok | Rainy days still work | forecast({ kind: "rainy", mm: 4 });
typeerror | Unknown weather kinds are rejected | forecast({ kind: "foggy" });
