---
title: Printing with console
kind: theory_practice
---
=== theory
`console.log()` is your window into a running Node program. It accepts **several values** at once and puts a space between them, so you rarely need to glue strings together yourself. For mixing text and values, **template literals** (backticks with `${...}`) read naturally:

```js
const cakes = 6;
console.log("Cakes in the window:", cakes);
console.log(`Only ${cakes} left, hurry!`);
```

A few more tools are worth knowing:

- `console.error()` and `console.warn()` are for problems. In a real terminal they go to a separate stream (stderr), so tools can tell errors apart from normal output.
- Placeholders: `%s` is replaced by a string and `%d` by a number, in order.
- `process.stdout.write()` prints text **without** adding a newline, handy for building one line in pieces.

```js
console.log("%s has %d muffins", "Tray A", 12);
process.stdout.write("Baking");
process.stdout.write("...");
console.log(" ready!");
```

```
Tray A has 12 muffins
Baking... ready!
```
=== task
The bakery's opening script uses three variables: `bakery`, `loaves` and `flavour`. Make the program print exactly these five lines:

```
Welcome to Crumb & Co!
Loaves today: 24
Rye: 24 loaves
Warning: oven 2 is running hot
Opening doors... done
```

1. Line 1: use a template literal containing `${bakery}`.
2. Line 2: pass two values to `console.log`: `"Loaves today:"` and `loaves`.
3. Line 3: use `console.log("%s: %d loaves", flavour, loaves)`.
4. Line 4: print it with `console.warn`.
5. Line 5: call `process.stdout.write("Opening doors...")`, then `console.log(" done")`.
=== hint
`process.stdout.write` does not end the line, so the next `console.log` continues on the same line.
=== starter
const bakery = "Crumb & Co";
const loaves = 24;
const flavour = "Rye";

console.log("Welcome!");
// Print the five lines described in the task
=== solution
const bakery = "Crumb & Co";
const loaves = 24;
const flavour = "Rye";

console.log(`Welcome to ${bakery}!`);
console.log("Loaves today:", loaves);
console.log("%s: %d loaves", flavour, loaves);
console.warn("Warning: oven 2 is running hot");
process.stdout.write("Opening doors...");
console.log(" done");
=== tests
output | The program prints all five lines | Welcome to Crumb & Co!\nLoaves today: 24\nRye: 24 loaves\nWarning: oven 2 is running hot\nOpening doors... done
code | You used a template literal with ${bakery} | /`[^`]*\$\{bakery\}[^`]*`/
code | You used the %s and %d placeholders | /%s[\s\S]*%d/
code | You used console.warn | /console\.warn\(/
code | You used process.stdout.write | /process\.stdout\.write\(/
