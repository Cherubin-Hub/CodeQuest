---
title: The process object
kind: theory_practice
---
=== theory
Every Node program can reach a global object called `process`. It describes the program that is running right now.

- `process.argv` is an array of the command-line words. The first two are the path to `node` and to your file, so the words you typed after the file name start at index 2.
- `process.env` holds **environment variables**, settings passed in from outside. A missing one is `undefined`, so give it a fallback with `??`.
- The **exit code** tells the terminal how things went: `0` means success, any other number (usually `1`) means something went wrong. `process.exit(1)` stops the program on the spot; `process.exitCode = 1` lets it finish what it is doing and then exit with that code.
- `process.platform` and `process.version` tell you the operating system and Node version.

```bash
node trip.js Oslo 4
```

```js
const [city, nights] = process.argv.slice(2);
const currency = process.env.CURRENCY ?? "EUR";
console.log(`${nights} nights in ${city}, paid in ${currency}`);
if (Number(nights) > 30) {
  console.error("That is a very long holiday!");
  process.exitCode = 1;
}
```

```
4 nights in Oslo, paid in EUR
```

In CodeQuest, a lesson's command-line words come from the read-only `.argv` tab.
=== task
The bike rental desk runs this program as `node index.js Maple 8` (see the `.argv` tab).

1. First print `Running Node <version> on <platform>` using `process.version` and `process.platform`.
2. Read the two arguments from `process.argv.slice(2)`: the station name and the number of bikes.
3. Print `Station: Maple` and then `Bikes requested: 8` (use the argument values, not fixed text).
4. Create `const limit = Number(process.env.BIKE_LIMIT ?? 5);`.
5. If the number of bikes is greater than `limit`, print `Sorry, the limit is 5 bikes per rental` with `console.error` (use `limit` in the message) and set `process.exitCode = 1`.
=== hint
Arguments are strings: wrap the bike count in `Number(...)` before comparing. `process.exitCode = 1` makes the program finish with code 1.
=== setup
==> .argv <==
Maple 8
=== starter
console.log("Bike rental desk");
// 1. Print the Node version and platform
// 2. Read the station and the bike count from process.argv
// 3. Check the bike count against the limit
=== solution
console.log(`Running Node ${process.version} on ${process.platform}`);

const [station, bikes] = process.argv.slice(2);
console.log(`Station: ${station}`);
console.log(`Bikes requested: ${bikes}`);

const limit = Number(process.env.BIKE_LIMIT ?? 5);
if (Number(bikes) > limit) {
  console.error(`Sorry, the limit is ${limit} bikes per rental`);
  process.exitCode = 1;
}
=== tests
expr | The first line shows the Node version and platform | $logs()[0] === `Running Node ${process.version} on ${process.platform}`
expr | The station and bike count come from the arguments | $logs()[1] === "Station: Maple" && $logs()[2] === "Bikes requested: 8"
includes | The limit error is printed | Sorry, the limit is 5 bikes per rental
expr | The program exits with code 1 | ($exit() ?? process.exitCode) === 1
code | You read process.argv and process.env | /process\.argv[\s\S]*process\.env|process\.env[\s\S]*process\.argv/
