---
title: "Reading Code: A Pipeline with a Sorting Bug"
kind: theory_practice
xp: 10
---
=== theory
The native pipe `|>` passes the value on its left as the **first argument** of the call on its right, so `df |> f(2)` means `f(df, 2)`. Read a pipeline left to right, checking what each step returns.
=== task
The pipeline should show the 2 best-rated movies released since 2000, best first, but it returns the worst ones.
1. Read `top_n_movies()` and `recent()`.
2. Fix the sort inside `top_n_movies()` so the highest rating comes first. Leave the pipeline line unchanged.
=== hint
`order(df$rating)` sorts ascending. Negate the column to sort descending.
=== starter
movies <- data.frame(
  title = c("Arrival", "Up", "Heat", "Coco", "Alien"),
  rating = c(7.9, 8.3, 8.3, 8.4, 8.5),
  year = c(2016, 2009, 1995, 2017, 1979)
)

top_n_movies <- function(df, n = 3) {
  ranked <- df[order(df$rating), ]
  head(ranked, n)
}

recent <- function(df, since) subset(df, year >= since)

movies |> recent(2000) |> top_n_movies(2)
=== solution
movies <- data.frame(
  title = c("Arrival", "Up", "Heat", "Coco", "Alien"),
  rating = c(7.9, 8.3, 8.3, 8.4, 8.5),
  year = c(2016, 2009, 1995, 2017, 1979)
)

top_n_movies <- function(df, n = 3) {
  ranked <- df[order(-df$rating), ]
  head(ranked, n)
}

recent <- function(df, since) subset(df, year >= since)

movies |> recent(2000) |> top_n_movies(2)
=== tests
output | Shows Coco then Up | title rating year\n4  Coco    8.4 2017\n2    Up    8.3 2009
code | Keeps the pipeline | /movies\s*\|>\s*recent\s*\(\s*2000\s*\)\s*\|>\s*top_n_movies\s*\(\s*2\s*\)/
