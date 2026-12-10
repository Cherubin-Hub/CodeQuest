---
title: "Reading Code: A Score-Cleaning Script"
kind: theory_practice
xp: 10
---
=== theory
When you inherit a script, read it top to bottom and track what each variable holds. Pay special attention to missing values: most summary functions return `NA` as soon as one input is `NA`, unless you pass `na.rm = TRUE`.
=== task
The script in the editor cleans raw quiz scores, but the average prints `NA`.
1. Read the script and find why `average` is `NA`.
2. Fix it so the average ignores missing scores. The output must be `Valid scores: 4` and then `Average: 80.5`.
=== hint
`as.numeric("")` gives `NA`, so `scores` contains an `NA`. `mean()` needs `na.rm = TRUE`.
=== starter
# clean_scores.R: normalises raw quiz scores
raw <- c("78", "91", "", "65", "88")
scores <- suppressWarnings(as.numeric(raw))
valid <- scores[!is.na(scores)]
cat("Valid scores:", length(valid), "\n")

average <- mean(scores)
cat("Average:", round(average, 1), "\n")
=== solution
# clean_scores.R: normalises raw quiz scores
raw <- c("78", "91", "", "65", "88")
scores <- suppressWarnings(as.numeric(raw))
valid <- scores[!is.na(scores)]
cat("Valid scores:", length(valid), "\n")

average <- mean(scores, na.rm = TRUE)
cat("Average:", round(average, 1), "\n")
=== tests
output | Prints the count and an average that ignores NA | Valid scores: 4\nAverage: 80.5
expr | average is 80.5 | $var("average") === 80.5
