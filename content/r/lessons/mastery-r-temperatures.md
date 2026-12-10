---
title: "Challenge: Weekly Temperatures"
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine named vectors, vectorized arithmetic, logical filtering and `cat()` to analyse a week of temperatures.
=== task
1. Create `celsius <- c(Mon = 12.5, Tue = 18, Wed = 21.5, Thu = 9, Fri = 15)`.
2. Convert to Fahrenheit with `celsius * 9 / 5 + 32`, store it in `fahrenheit`, and auto-print it.
3. Store the names of the days warmer than 60 F in `warm` (use `names(fahrenheit)[...]`) and auto-print it.
4. Print `Average: 15.2 C` using `cat("Average:", mean(celsius), "C\n")`.
=== hint
Arithmetic keeps the names, so `fahrenheit` is still named by day. `names(fahrenheit)[fahrenheit > 60]` returns the matching day names.
=== starter
celsius <- c(Mon = 12.5, Tue = 18, Wed = 21.5, Thu = 9, Fri = 15)
# Convert, filter warm days, and print the average

=== solution
celsius <- c(Mon = 12.5, Tue = 18, Wed = 21.5, Thu = 9, Fri = 15)
fahrenheit <- celsius * 9 / 5 + 32
fahrenheit
warm <- names(fahrenheit)[fahrenheit > 60]
warm
cat("Average:", mean(celsius), "C\n")
=== tests
output | Prints the named Fahrenheit vector, warm days and the average | Mon  Tue  Wed  Thu  Fri\n54.5 64.4 70.7 48.2 59.0\n[1] "Tue" "Wed"\nAverage: 15.2 C
expr | warm holds Tue and Wed | JSON.stringify($vec("warm")) === '["Tue","Wed"]'
expr | fahrenheit keeps the day names | $names("fahrenheit").join(",") === "Mon,Tue,Wed,Thu,Fri"
