---
title: Functions That Return Nothing
kind: theory_practice
---
=== theory
Some functions do a job (print, update, save) and hand nothing back. Their return type is `void`:

```ts
function ringBell(platform: number): void {
  console.log(`Ding! Platform ${platform}`);
}

const result: string = ringBell(2); // ✗ Type 'void' is not assignable to type 'string'.
```

`void` also stops you returning a value by accident: `return "done";` inside `ringBell` is an error.

It's common in callback types: `(stop: string) => void` means "a function you call for its effect; I won't use what it returns".

You may also spot `never` one day. It's for functions that never finish at all, such as one that always throws an error. You'll meet it properly later in the course.
=== task
1. `announce` is marked `: void` but returns a string, so it doesn't type-check. Make it `console.log` the message instead (keep the text and the `: void`).
2. Write `everyStop(stops: string[], action: (stop: string) => void): void` that calls `action` once for each stop, in order.

The program should print:
```
Next stop: Maple Street in 2 min
Next stop: Old Mill in 5 min
Now boarding at Maple Street
Now boarding at Old Mill
Now boarding at Harbor
```
=== hint
Inside `everyStop`, `stops.forEach(action);` or a `for...of` loop calling `action(stop)` both work.
=== starter
function announce(station: string, minutes: number): void {
  return `Next stop: ${station} in ${minutes} min`;
}

// Write everyStop here

announce("Maple Street", 2);
announce("Old Mill", 5);
everyStop(["Maple Street", "Old Mill", "Harbor"], (stop) => {
  console.log(`Now boarding at ${stop}`);
});
=== solution
function announce(station: string, minutes: number): void {
  console.log(`Next stop: ${station} in ${minutes} min`);
}

function everyStop(stops: string[], action: (stop: string) => void): void {
  for (const stop of stops) {
    action(stop);
  }
}

announce("Maple Street", 2);
announce("Old Mill", 5);
everyStop(["Maple Street", "Old Mill", "Harbor"], (stop) => {
  console.log(`Now boarding at ${stop}`);
});
=== tests
output | Prints the announcements | Next stop: Maple Street in 2 min\nNext stop: Old Mill in 5 min\nNow boarding at Maple Street\nNow boarding at Old Mill\nNow boarding at Harbor
code | everyStop returns void | /everyStop\s*\([\s\S]*?\)\s*:\s*void\s*\{/
code | action has a function type | /action\s*:\s*\(\s*\w+\s*:\s*string\s*\)\s*=>\s*void/
typeerror | announce gives back nothing usable | const message: string = announce("Harbor", 1);
typeerror | action must be a function | everyStop(["Harbor"], "board");
