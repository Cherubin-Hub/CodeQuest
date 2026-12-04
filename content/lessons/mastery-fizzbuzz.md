---
title: Mastery Challenge
kind: mastery
xp: 30
---
=== theory
🐝 **FizzBuzz** is one of the most famous coding interview warm-ups. It combines loops, conditionals and the modulo operator — everything you've learned so far!
=== task
Print the numbers from `1` to `15`, but:

- for multiples of **3** print `Fizz` instead of the number
- for multiples of **5** print `Buzz`
- for multiples of **both 3 and 5** print `FizzBuzz`
=== hint
Check the "both" case **first**: `if (i % 3 === 0 && i % 5 === 0)` (or `i % 15 === 0`).
=== starter
// FizzBuzz from 1 to 15

=== solution
for (let i = 1; i <= 15; i++) {
  if (i % 15 === 0) {
    console.log("FizzBuzz");
  } else if (i % 3 === 0) {
    console.log("Fizz");
  } else if (i % 5 === 0) {
    console.log("Buzz");
  } else {
    console.log(i);
  }
}
=== tests
code | Uses a loop | /for\s*\(|while\s*\(/
code | Uses the % operator | /%/
output | Prints FizzBuzz 1–15 | 1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz
