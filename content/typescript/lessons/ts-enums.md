---
title: Numeric Enums
kind: theory_practice
---
=== theory
Sometimes a value can only be one of a few named options: a game's difficulty, a traffic light, a day of the week. An **enum** gives that set of options one name:

```ts
enum Difficulty {
  Easy,
  Normal,
  Hard,
}

let mode: Difficulty = Difficulty.Hard;
console.log(mode); // 2
```

Each member is really a number, counting up from `0`: `Easy` is `0`, `Normal` is `1`, `Hard` is `2`. The enum is also a type, so a parameter typed `Difficulty` only accepts its members:

```ts
function startGame(level: Difficulty) {}
startGame(Difficulty.Easy);
startGame("Easy"); // ✗ a string isn't a Difficulty
```

Numeric enums also work backwards: `Difficulty[2]` gives the member's name, `"Hard"`. That's handy for printing. Unlike types, enums don't disappear when your code runs: TypeScript turns them into a real object.
=== task
1. Create a numeric enum `Weather` with the members `Sunny`, `Cloudy`, `Rainy` and `Stormy` (in that order).
2. Finish `packingTip` so its parameter `weather` has the type `Weather` and it returns a `string`: `"Bring sunglasses"` for `Sunny`, `"Bring a jacket"` for `Cloudy`, `"Bring an umbrella"` for `Rainy` and `"Stay inside"` for `Stormy`.

The program should print:
`Today: Rainy (2)`
`Bring an umbrella`
=== hint
Compare against the members, for example `case Weather.Sunny:` inside a `switch (weather)`.
=== starter
// 1. Create the Weather enum here

// 2. Type the parameter and finish the function
function packingTip(weather) {
  // ...
  return "";
}

const today = Weather.Rainy;
console.log(`Today: ${Weather[today]} (${today})`);
console.log(packingTip(today));
=== solution
enum Weather {
  Sunny,
  Cloudy,
  Rainy,
  Stormy,
}

function packingTip(weather: Weather): string {
  switch (weather) {
    case Weather.Sunny:
      return "Bring sunglasses";
    case Weather.Cloudy:
      return "Bring a jacket";
    case Weather.Rainy:
      return "Bring an umbrella";
    case Weather.Stormy:
      return "Stay inside";
  }
}

const today = Weather.Rainy;
console.log(`Today: ${Weather[today]} (${today})`);
console.log(packingTip(today));
=== tests
output | Prints today's weather and tip | Today: Rainy (2)\nBring an umbrella
code | Declares the Weather enum | /enum\s+Weather\b/
expr | Every member gets the right tip | packingTip(Weather.Sunny) === "Bring sunglasses" && packingTip(Weather.Cloudy) === "Bring a jacket" && packingTip(Weather.Stormy) === "Stay inside"
typeok | Weather members are Weather values | const w: Weather = Weather.Cloudy;
typeerror | packingTip only accepts Weather members | packingTip("Sunny");
