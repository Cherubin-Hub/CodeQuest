---
title: Trace Execution One Line at a Time
kind: theory_practice
---
=== theory
JavaScript executes ordinary statements in order. Reassignment changes what later reads observe; it does not rewrite output already printed. Before running a program, trace each variable on paper. This is a useful first debugging tool even before a debugger. Compare your prediction with the console and locate the first disagreement.
=== task
Repair the three lines so they print Start, Working, Done, each on its own line. Keep three separate console.log statements.
=== hint
Read the requested order from top to bottom; each console.log produces the next line.
=== starter
console.log("Done");
console.log("Start");
console.log("Working");
=== solution
console.log("Start");
console.log("Working");
console.log("Done");
=== tests
output | Prints the execution sequence | Start\nWorking\nDone
=== quiz
? What does this print?
```js
let msg = "Start";
console.log(msg);
msg = "Done";
```
+ `Start`
- `Done`
- `Start` and then `Done`
> `console.log` runs while `msg` is still `"Start"`. Changing `msg` afterwards doesn't rewrite what was already printed.

? What does this print?
```js
let step = 1;
step = 5;
console.log(step);
```
- `1`
+ `5`
- `1` and then `5`
> By the time `console.log` runs, `step` has been reassigned to `5`.

? What does this print?
```js
console.log("C");
console.log("A");
console.log("B");
```
- `A`, `B`, `C` (sorted)
+ `C`, `A`, `B`
- `B`, `A`, `C`
> Statements run in the order they're written, top to bottom.

? Your prediction and the real output disagree. What's a good first step?
- Rewrite the whole program
+ Find the first line where they disagree
- Delete lines until it works
> Tracing line by line and finding the first disagreement points you straight to the problem.
