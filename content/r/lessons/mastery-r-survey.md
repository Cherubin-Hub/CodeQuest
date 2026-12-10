---
title: "Challenge: Survey Results"
kind: mastery
xp: 25
gems: 5
---
=== theory
Summarise survey answers with a factor and `table()`, then package the results in a list.

`which.max()` returns the position of the largest value, so `names(counts)[which.max(counts)]` is the most common answer. `counts[["yes"]]` pulls one count out of a table by name.
=== task
1. Create `answers <- c("yes", "no", "yes", "maybe", "yes", "no", "yes")`.
2. Make `responses <- factor(answers, levels = c("yes", "no", "maybe"))`.
3. Store `table(responses)` in `counts` and auto-print it.
4. Find the most common answer and print `Most common: yes` with `cat("Most common:", most, "\n")`.
5. Print the share of yes answers rounded to 1 decimal: `cat("Yes share:", share, "%\n")` where `share <- round(counts[["yes"]] / length(responses) * 100, 1)`.
6. Store `survey <- list(total = length(responses), counts = counts)`.
=== hint
The table keeps the level order you chose: yes, no, maybe.
=== starter
answers <- c("yes", "no", "yes", "maybe", "yes", "no", "yes")
# Build the factor, count, and summarise

=== solution
answers <- c("yes", "no", "yes", "maybe", "yes", "no", "yes")
responses <- factor(answers, levels = c("yes", "no", "maybe"))
counts <- table(responses)
counts
most <- names(counts)[which.max(counts)]
cat("Most common:", most, "\n")
share <- round(counts[["yes"]] / length(responses) * 100, 1)
cat("Yes share:", share, "%\n")
survey <- list(total = length(responses), counts = counts)
=== tests
output | Prints the counts, the most common answer and the share | responses\n  yes    no maybe\n    4     2     1\nMost common: yes\nYes share: 57.1 %
expr | survey stores the total | $r('survey$total') === 7
expr | most is "yes" | $var("most") === "yes"
