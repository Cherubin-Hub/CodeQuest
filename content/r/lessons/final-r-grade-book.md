---
title: "Final Challenge: Grade Book"
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine a vectorized helper function, a new data-frame column, `aggregate()` and `table()`.
=== task
Using `grades` from the starter:
1. Write `letter(s)` that returns `"A"` for scores of 85 and above, `"B"` for 70 and above, and `"C"` otherwise. It must work on a whole vector (use nested `ifelse()`).
2. Add `grades$letter <- letter(grades$score)`.
3. Store the mean score per student from `aggregate(score ~ student, data = grades, FUN = mean)` in `avg` and auto-print it.
4. Print `Top student: Cy` using the row with the highest average.
5. Auto-print `table(grades$letter)`.
=== hint
`avg$student[which.max(avg$score)]` gives the top student.
=== starter
grades <- data.frame(
  student = c("Ana", "Ana", "Ben", "Ben", "Cy", "Cy"),
  subject = c("math", "art", "math", "art", "math", "art"),
  score = c(90, 80, 70, 65, 85, 95)
)
# Write letter(), add the column, aggregate and count

=== solution
grades <- data.frame(
  student = c("Ana", "Ana", "Ben", "Ben", "Cy", "Cy"),
  subject = c("math", "art", "math", "art", "math", "art"),
  score = c(90, 80, 70, 65, 85, 95)
)
letter <- function(s) {
  ifelse(s >= 85, "A", ifelse(s >= 70, "B", "C"))
}
grades$letter <- letter(grades$score)
avg <- aggregate(score ~ student, data = grades, FUN = mean)
avg
best <- avg$student[which.max(avg$score)]
cat("Top student:", best, "\n")
table(grades$letter)
=== tests
output | Prints the averages, the top student and the letter counts | student score\n1     Ana  85.0\n2     Ben  67.5\n3      Cy  90.0\nTop student: Cy\n\nA B C\n3 2 1
expr | letter() is vectorized | JSON.stringify($call("letter", [86, 75, 10])) === '["A","B","C"]'
expr | letter column added | $var("grades").letter.join("") === "ABBCAA"
