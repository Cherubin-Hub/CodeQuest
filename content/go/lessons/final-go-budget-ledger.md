---
title: Challenge: Budget Ledger Aggregator
kind: mastery
xp: 25
gems: 5
---
=== theory
Unite structs, interfaces, maps, slices, `sort.Slice`, and closures into a clean **Budget Ledger** aggregator.
=== task
1. Define `type Entry interface { Category() string; SignedAmount() int }`.
2. Define `type Expense struct { Cat string; Cents int }` and `type Refund struct { Cat string; Cents int }`:
   - Both return `Cat` for `Category()`.
   - `Expense.SignedAmount()` returns `-e.Cents`; `Refund.SignedAmount()` returns `r.Cents`.
3. Write `summarize(entries []Entry) (map[string]int, []string)`:
   - Aggregate `totals[e.Category()] += e.SignedAmount()`.
   - Collect unique categories into `cats`, sort `cats` using `sort.Slice(cats, func(i, j int) bool { return totals[cats[i]] < totals[cats[j]] })` (most negative net spend first!).
   - Return `totals, cats`.
4. In `main()`:
   - Use entries: `Expense{"cloud", 500}`, `Expense{"food", 200}`, `Refund{"cloud", 150}`, `Expense{"travel", 600}`.
   - Print `"<cat>: <total>"` for each category in `cats`.
=== hint
Notice `Expense{"cloud", 500}` + `Refund{"cloud", 150}` gives `"cloud": -350`, while `"travel"` is `-600` and `"food"` is `-200`, so ascending sort prints `travel`, `cloud`, `food`!
=== starter
package main

import (
  "fmt"
  "sort"
)

type Entry interface {
  Category() string
  SignedAmount() int
}

// Implement Expense, Refund, and summarize(entries []Entry) (map[string]int, []string)

func main() {
  entries := []Entry{
    Expense{Cat: "cloud", Cents: 500},
    Expense{Cat: "food", Cents: 200},
    Refund{Cat: "cloud", Cents: 150},
    Expense{Cat: "travel", Cents: 600},
  }
  // Call summarize(entries) and print "<cat>: <total>"
  _ = entries
  _ = sort.Slice
  _ = fmt.Println
}
=== solution
package main

import (
  "fmt"
  "sort"
)

type Entry interface {
  Category() string
  SignedAmount() int
}

type Expense struct {
  Cat   string
  Cents int
}

func (e Expense) Category() string  { return e.Cat }
func (e Expense) SignedAmount() int { return -e.Cents }

type Refund struct {
  Cat   string
  Cents int
}

func (r Refund) Category() string  { return r.Cat }
func (r Refund) SignedAmount() int { return r.Cents }

func summarize(entries []Entry) (map[string]int, []string) {
  totals := make(map[string]int)
  cats := []string{}
  for _, e := range entries {
    cat := e.Category()
    if _, ok := totals[cat]; !ok {
      cats = append(cats, cat)
    }
    totals[cat] += e.SignedAmount()
  }
  sort.Slice(cats, func(i, j int) bool {
    return totals[cats[i]] < totals[cats[j]]
  })
  return totals, cats
}

func main() {
  entries := []Entry{
    Expense{Cat: "cloud", Cents: 500},
    Expense{Cat: "food", Cents: 200},
    Refund{Cat: "cloud", Cents: 150},
    Expense{Cat: "travel", Cents: 600},
  }
  totals, cats := summarize(entries)
  for _, c := range cats {
    fmt.Printf("%s: %d\n", c, totals[c])
  }
}
=== tests
output | Aggregates signed entries and sorts by net total | travel: -600\ncloud: -350\nfood: -200
code | Uses Entry interface, map totals, and sort.Slice | /type\s+Entry\s+interface[\s\S]*make\s*\(\s*map\[string\]int\s*\)[\s\S]*sort\.Slice/
