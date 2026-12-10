---
title: "Challenge: Class Report"
kind: mastery
xp: 25
gems: 5
---
=== theory
Build a report from a data frame: compute new columns, sort, select columns and print a summary line.
=== task
Using `students` from the starter:
1. Add `avg` = the mean of `math` and `reading` for each student (`(math + reading) / 2`).
2. Add `status` = `"pass"` when `avg >= 70`, otherwise `"fail"`.
3. Store the rows sorted by `avg` (highest first) with only `name`, `avg` and `status` in `report`, and auto-print it.
4. Print `Passed: 3 of 4` using `cat("Passed:", ..., "of", nrow(students), "\n")`.
=== hint
`students[order(-students$avg), c("name", "avg", "status")]` does the sort and the column choice in one step.
=== starter
students <- data.frame(
  name = c("Ana", "Ben", "Cara", "Dev"),
  math = c(88, 62, 75, 91),
  reading = c(92, 58, 81, 70)
)
# Add avg and status, build the report, print the pass count

=== solution
students <- data.frame(
  name = c("Ana", "Ben", "Cara", "Dev"),
  math = c(88, 62, 75, 91),
  reading = c(92, 58, 81, 70)
)
students$avg <- (students$math + students$reading) / 2
students$status <- ifelse(students$avg >= 70, "pass", "fail")
report <- students[order(-students$avg), c("name", "avg", "status")]
report
cat("Passed:", sum(students$status == "pass"), "of", nrow(students), "\n")
=== tests
output | Prints the sorted report and the pass count | name  avg status\n1  Ana 90.0   pass\n4  Dev 80.5   pass\n3 Cara 78.0   pass\n2  Ben 60.0   fail\nPassed: 3 of 4
expr | report has three columns | $names("report").join(",") === "name,avg,status"
expr | avg is computed for every student | JSON.stringify($var("students").avg) === "[90,60,78,80.5]"
