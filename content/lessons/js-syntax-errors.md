---
title: Repair a Syntax Error
kind: theory_practice
---
=== theory
A SyntaxError means JavaScript cannot parse the program. An unclosed string or parenthesis prevents even earlier lines from running. Error messages point near the problem, sometimes just after its actual location. Check matching quotes, parentheses, braces, and spelling before changing the program’s intended behavior.
=== task
Fix the missing quote and parenthesis so the program prints Ready to learn.
=== hint
The text needs matching double quotes, and console.log needs matching parentheses.
=== starter
console.log("Ready to learn;
=== solution
console.log("Ready to learn");
=== tests
output | Repaired syntax prints the message | Ready to learn
