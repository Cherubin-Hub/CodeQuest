---
title: "Recap: Grade Calculator"
kind: mastery
xp: 25
gems: 5
---
=== theory
Wrap an `if` / `else if` chain in a reusable function, then call it from a loop.
=== task
1. Write `letter_grade(score)` that returns `"A"` for 90 and above, `"B"` for 80 and above, `"C"` for 70 and above, and `"F"` otherwise.
2. Create `scores <- c(95, 83, 71, 50)`.
3. Loop over `scores` and print each one as `95 -> A` using `cat(s, "->", letter_grade(s), "\n")`.
=== hint
Check the highest threshold first: `if (score >= 90) "A" else if (score >= 80) "B" ...`.
=== starter
letter_grade <- function(score) {
  # return the letter
}
scores <- c(95, 83, 71, 50)
=== solution
letter_grade <- function(score) {
  if (score >= 90) {
    "A"
  } else if (score >= 80) {
    "B"
  } else if (score >= 70) {
    "C"
  } else {
    "F"
  }
}
scores <- c(95, 83, 71, 50)
for (s in scores) {
  cat(s, "->", letter_grade(s), "\n")
}
=== tests
output | Prints a grade for each score | 95 -> A\n83 -> B\n71 -> C\n50 -> F
expr | Boundaries are correct | $call("letter_grade", 90) === "A" && $call("letter_grade", 89) === "B" && $call("letter_grade", 70) === "C" && $call("letter_grade", 69) === "F"
