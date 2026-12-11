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
