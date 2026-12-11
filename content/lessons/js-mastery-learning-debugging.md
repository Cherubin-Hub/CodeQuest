---
title: Fix the Launch Countdown
kind: mastery
---
=== theory
🚀 **Mission control has a bug!** The rocket's countdown program won't even start, and the lines are in the wrong order.

Trace the program line by line and repair the syntax, just like a real debugging session.
=== task
The starter code has **two syntax errors** and its lines are in the wrong order.

Fix the missing quote and the missing parenthesis, then reorder the lines so the program prints exactly:

```
Countdown started
3
2
1
Liftoff!
```

Keep five separate `console.log` statements, one per line.
=== hint
First make the program run: every string needs matching `"` quotes and every `console.log(` needs a closing `)`. Then read the expected output top to bottom and move the lines to match.
=== starter
console.log("Liftoff!");
console.log("Countdown started");
console.log("1);
console.log("2");
console.log("3";
=== solution
console.log("Countdown started");
console.log("3");
console.log("2");
console.log("1");
console.log("Liftoff!");
=== tests
output | Prints the countdown in order | Countdown started\n3\n2\n1\nLiftoff!
code | Has five console.log statements | /^(\s*console\.log\([^\n]*\);?\s*){5}$/
nocode | One statement per line | /\)[ \t]*;?[ \t]*console/
nocode | Prints each line separately | /\\n/
nocode | No leftover unclosed string | /"[123]\)/
