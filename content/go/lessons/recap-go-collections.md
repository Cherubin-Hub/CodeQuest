---
title: Recap: Word Frequency Counter
kind: mastery
xp: 25
gems: 5
---
=== theory
Unite slices, `append`, `range`, and `map[string]int` to tally items and extract keys cleanly.
=== task
Write a function `countWords(words []string) map[string]int` that counts how many times each word appears in `words`.

Inside `func main()`:
1. Given `words := []string{"go", "rust", "go", "ts", "go", "rust"}`, call `counts := countWords(words)`.
2. Check `"python"` using comma-ok (`pyCount, pyOk := counts["python"]`).
3. Create a slice `order := []string{"go", "rust", "ts"}` and loop over `order` with `range` to build `parts` (Wait: collect formatted `"word:count"` into `summary := []string{}` using `append` and `fmt.Sprintf("%s:%d", w, counts[w])`).
4. Print `summary` and `"python=0(false) unique=3"` on two lines:
   - `fmt.Println(summary)`
   - `fmt.Printf("python=%d(%t) unique=%d\n", pyCount, pyOk, len(counts))`
=== hint
Inside `countWords`, create `counts := make(map[string]int)` and increment `counts[w]++` inside `for _, w := range words`.
=== starter
package main

import "fmt"

func countWords(words []string) map[string]int {
  // Count occurrences of each word
  return nil
}

func main() {
  words := []string{"go", "rust", "go", "ts", "go", "rust"}
  counts := countWords(words)
  // Check "python" with comma-ok, build summary slice for order, and print
  _ = counts
}
=== solution
package main

import "fmt"

func countWords(words []string) map[string]int {
  counts := make(map[string]int)
  for _, w := range words {
    counts[w]++
  }
  return counts
}

func main() {
  words := []string{"go", "rust", "go", "ts", "go", "rust"}
  counts := countWords(words)
  pyCount, pyOk := counts["python"]

  order := []string{"go", "rust", "ts"}
  summary := []string{}
  for _, w := range order {
    summary = append(summary, fmt.Sprintf("%s:%d", w, counts[w]))
  }

  fmt.Println(summary)
  fmt.Printf("python=%d(%t) unique=%d\n", pyCount, pyOk, len(counts))
}
=== tests
output | Prints word counts and missing key check | [go:3 rust:2 ts:1]\npython=0(false) unique=3
expr | countWords tallies words accurately | $call("countWords", ["a", "b", "a"]).a === 2 && $call("countWords", ["a", "b", "a"]).b === 1
code | Uses make(map[string]int) and range | /\bmake\s*\(\s*map\[string\]int\s*\)[\s\S]*\brange\b/
