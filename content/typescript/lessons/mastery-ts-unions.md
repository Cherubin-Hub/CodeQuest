---
title: Mastery Challenge
kind: mastery
---
=== theory
The weather network is a mess: some stations report Celsius, some Fahrenheit, an old sensor sends its numbers as text, and one station is offline. Your job is to turn all of it into a clean report.

You'll need everything from this chapter: a literal union for the unit, a union for the reading, `typeof` narrowing for the old sensor, and a `null` check for the offline station.
=== task
Write these types and functions:

- `type Unit` that allows only `"C"` and `"F"`.
- `interface Reading` with `station` (`string`), `temp` (`number | string | null`) and `unit` (`Unit`).
- `toCelsius(reading: Reading): number | null`:
  - return `null` if `temp` is `null`
  - if `temp` is a string, turn it into a number with `Number(...)`
  - if the unit is `"F"`, convert with `(value - 32) * 5 / 9` and round with `Math.round`
  - otherwise return the value as it is
- `report(reading: Reading): string` returns `<station>: offline` when `toCelsius` gives `null`, otherwise `<station>: <celsius>C`.

The program should print:

`Harbor: 18C`
`Ridge: 10C`
`Valley: offline`
`Desert: 35C`
=== hint
Handle `null` first, then `const value = typeof reading.temp === "string" ? Number(reading.temp) : reading.temp;`.
=== starter
// Create Unit, Reading, toCelsius and report here


const readings: Reading[] = [
  { station: "Harbor", temp: 18, unit: "C" },
  { station: "Ridge", temp: "50", unit: "F" },
  { station: "Valley", temp: null, unit: "C" },
  { station: "Desert", temp: 95, unit: "F" },
];

for (const r of readings) {
  console.log(report(r));
}
=== solution
type Unit = "C" | "F";

interface Reading {
  station: string;
  temp: number | string | null;
  unit: Unit;
}

function toCelsius(reading: Reading): number | null {
  if (reading.temp === null) {
    return null;
  }
  const value = typeof reading.temp === "string" ? Number(reading.temp) : reading.temp;
  if (reading.unit === "F") {
    return Math.round(((value - 32) * 5) / 9);
  }
  return value;
}

function report(reading: Reading): string {
  const celsius = toCelsius(reading);
  if (celsius === null) {
    return `${reading.station}: offline`;
  }
  return `${reading.station}: ${celsius}C`;
}

const readings: Reading[] = [
  { station: "Harbor", temp: 18, unit: "C" },
  { station: "Ridge", temp: "50", unit: "F" },
  { station: "Valley", temp: null, unit: "C" },
  { station: "Desert", temp: 95, unit: "F" },
];

for (const r of readings) {
  console.log(report(r));
}
=== tests
output | Prints the weather report | Harbor: 18C\nRidge: 10C\nValley: offline\nDesert: 35C
expr | toCelsius converts text Fahrenheit | toCelsius({ station: "T", temp: "212", unit: "F" }) === 100
expr | toCelsius returns null when offline | toCelsius({ station: "T", temp: null, unit: "C" }) === null
typeok | A text temperature is allowed | const old: Reading = { station: "Mill", temp: "70", unit: "F" };
typeerror | Only C and F are valid units | const kelvin: Reading = { station: "Lab", temp: 300, unit: "K" };
