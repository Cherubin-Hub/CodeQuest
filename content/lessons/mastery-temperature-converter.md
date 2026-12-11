---
title: Temperature Converter
kind: mastery
xp: 30
---
=== theory
🌡️ **Weather app.** You're building the conversion logic for a weather widget used around the world.

This challenge combines functions, return values, conditionals and template literals.
=== task
Write three functions:

1. `toFahrenheit(celsius)` → returns `celsius * 9 / 5 + 32`
2. `describe(celsius)` → returns:
   - `"hot"` when 30 or above
   - `"warm"` when 20 or above
   - `"cold"` otherwise
3. `report(celsius)` → returns a string like `25°C / 77°F is warm` (use the two functions above)

Finally, print `report(25)`.
=== hint
Inside `report`: `` return `${celsius}°C / ${toFahrenheit(celsius)}°F is ${describe(celsius)}`; ``
=== starter
// Write your three functions here

=== solution
function toFahrenheit(celsius) {
  return celsius * 9 / 5 + 32;
}

function describe(celsius) {
  if (celsius >= 30) {
    return "hot";
  } else if (celsius >= 20) {
    return "warm";
  }
  return "cold";
}

function report(celsius) {
  return `${celsius}°C / ${toFahrenheit(celsius)}°F is ${describe(celsius)}`;
}

console.log(report(25));
=== tests
expr | toFahrenheit(0) is 32 | toFahrenheit(0) === 32
expr | toFahrenheit(100) is 212 | toFahrenheit(100) === 212
expr | describe(35) is hot | describe(35) === 'hot'
expr | describe(20) is warm | describe(20) === 'warm'
expr | describe(5) is cold | describe(5) === 'cold'
expr | report(30) works | report(30) === '30°C / 86°F is hot'
output | Prints report(25) | 25°C / 77°F is warm
