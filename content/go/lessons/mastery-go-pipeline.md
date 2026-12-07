---
title: Mastery: Log Line Normalization Pipeline
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `strings`, `strconv`, `sort.Slice`, multiple returns, and closures into a clean data-processing pipeline.
=== task
Given raw score entries `"  ada:92 "`, `"grace:100"`, `"linus:85"`:
1. Write `parseEntry(line string) (string, int, bool)`:
   - Trim spaces and split on `":"`. If `len(parts) != 2`, return `"", 0, false`.
   - Uppercase the name with `strings.ToUpper(strings.TrimSpace(parts[0]))`.
   - Parse the score with `strconv.Atoi(strings.TrimSpace(parts[1]))`; if `err != nil`, return `"", 0, false`.
   - Return `name, score, true`.
2. In `main()`:
   - Parse `lines := []string{"  ada:92 ", "bad-line", "grace:100", "linus:85"}` into two parallel slices or a slice of `names` and `scores` — wait: build `names := []string{}` and `scores := map[string]int{}` for valid entries!
   - Sort `names` descending by `scores[name]` using `sort.Slice(names, func(i, j int) bool { return scores[names[i]] > scores[names[j]] })`.
   - Print each ranked entry as `fmt.Printf("%s=%d\n", n, scores[n])`.
=== hint
Use `sort.Slice` with a closure comparing `scores[names[i]] > scores[names[j]]` to sort `names` from highest score to lowest.
=== starter
package main

import (
  "fmt"
  "sort"
  "strconv"
  "strings"
)

func parseEntry(line string) (string, int, bool) {
  // Trim, split on ":", uppercase name, Atoi score
  return "", 0, false
}

func main() {
  lines := []string{"  ada:92 ", "bad-line", "grace:100", "linus:85"}
  names := []string{}
  scores := make(map[string]int)
  // Parse lines, sort names descending by score with sort.Slice, and print
  _ = lines
  _ = names
  _ = scores
  _ = sort.Slice
  _ = strconv.Atoi
  _ = strings.TrimSpace
  _ = fmt.Println
}
=== solution
package main

import (
  "fmt"
  "sort"
  "strconv"
  "strings"
)

func parseEntry(line string) (string, int, bool) {
  parts := strings.Split(strings.TrimSpace(line), ":")
  if len(parts) != 2 {
    return "", 0, false
  }
  name := strings.ToUpper(strings.TrimSpace(parts[0]))
  score, err := strconv.Atoi(strings.TrimSpace(parts[1]))
  if err != nil {
    return "", 0, false
  }
  return name, score, true
}

func main() {
  lines := []string{"  ada:92 ", "bad-line", "grace:100", "linus:85"}
  names := []string{}
  scores := make(map[string]int)
  for _, line := range lines {
    if name, score, ok := parseEntry(line); ok {
      names = append(names, name)
      scores[name] = score
    }
  }
  sort.Slice(names, func(i, j int) bool {
    return scores[names[i]] > scores[names[j]]
  })
  for _, n := range names {
    fmt.Printf("%s=%d\n", n, scores[n])
  }
}
=== tests
output | Parses, filters invalid lines, and sorts descending | GRACE=100\nADA=92\nLINUS=85
expr | parseEntry parses valid and invalid lines | $call("parseEntry", "  bob:77 ")[0] === "BOB" && $call("parseEntry", "  bob:77 ")[1] === 77 && $call("parseEntry", "  bob:77 ")[2] === true && $call("parseEntry", "invalid")[2] === false
code | Uses sort.Slice and strconv.Atoi | /strconv\.Atoi[\s\S]*sort\.Slice/
