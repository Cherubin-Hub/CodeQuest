---
title: "Recap: FizzBuzz"
kind: mastery
xp: 25
gems: 5
---
=== theory
FizzBuzz combines a loop, the modulo operator `%%` and an `if` / `else if` chain. Check the most specific case (divisible by both 3 and 5) first.
=== task
For each `i` in `1:15`:
- print `FizzBuzz` if `i` is divisible by 15,
- `Fizz` if divisible by 3,
- `Buzz` if divisible by 5,
- otherwise the number itself.

Use `cat(..., "\n")` so each value is on its own line (a trailing space before the newline is fine).
=== hint
`i %% 15 == 0` must be tested before `i %% 3 == 0`.
=== starter
for (i in 1:15) {
  # decide what to print
}
=== solution
for (i in 1:15) {
  if (i %% 15 == 0) {
    cat("FizzBuzz\n")
  } else if (i %% 3 == 0) {
    cat("Fizz\n")
  } else if (i %% 5 == 0) {
    cat("Buzz\n")
  } else {
    cat(i, "\n")
  }
}
=== tests
output | Prints FizzBuzz from 1 to 15 | 1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz
code | Uses %% | /%%/
