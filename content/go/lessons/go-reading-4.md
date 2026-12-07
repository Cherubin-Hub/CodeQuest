---
title: Reading Aggregation, Sort, and Defer Reports
kind: theory_practice
xp: 10
---
=== theory
Go reporting pipelines often combine maps for grouping, `sort.Strings` or `sort.Slice` for deterministic output order (remember Go maps have no guaranteed iteration order), and `defer` for guaranteed closing banners.
=== task
Read `report.go` and `main.go`, then complete `BuildReport` in `report.go`:
1. Group `sales` amounts by `s.Region` into `totals := make(map[string]int)`.
2. Collect unique region keys into `regions := []string{}` (only append when `!seen[s.Region]`), then call `sort.Strings(regions)` so output is alphabetical.
3. Defer `fmt.Println("=== END REPORT ===")` at the top of `BuildReport`? Wait: look at `main.go` — `BuildReport` returns `[]string` lines! Wait: let's follow `report.go`!
   Read `report.go`: `PrintReport(sales []Sale)` already has `defer fmt.Println("=== END ===")` and calls `BuildSummaryLines(sales)`.
   Complete `BuildSummaryLines(sales []Sale) []string`:
   - Tally totals per `Region` in `totals := make(map[string]int)`.
   - Collect the regions, sort them alphabetically with `sort.Strings(regions)`.
   - Build and return `lines` where each line is `fmt.Sprintf("%s: $%d", r, totals[r])`.
=== hint
Use `if _, ok := totals[s.Region]; !ok { regions = append(regions, s.Region) }` before adding `totals[s.Region] += s.Amount`, then `sort.Strings(regions)`.
=== starter
==> report.go <==
package main

import (
  "fmt"
  "sort"
)

type Sale struct {
  Region string
  Amount int
}

func BuildSummaryLines(sales []Sale) []string {
  totals := make(map[string]int)
  regions := []string{}
  // Group totals by Region, sort regions alphabetically, and format "<Region>: $<Total>"
  _ = totals
  _ = regions
  _ = sort.Strings
  _ = fmt.Sprintf
  return nil
}

func PrintReport(sales []Sale) {
  defer fmt.Println("=== END ===")
  fmt.Println("=== SALES ===")
  for _, line := range BuildSummaryLines(sales) {
    fmt.Println(line)
  }
}

==> main.go <==
package main

func main() {
  sales := []Sale{
    {Region: "west", Amount: 120},
    {Region: "east", Amount: 80},
    {Region: "west", Amount: 30},
    {Region: "north", Amount: 50},
  }
  PrintReport(sales)
}
=== solution
==> report.go <==
package main

import (
  "fmt"
  "sort"
)

type Sale struct {
  Region string
  Amount int
}

func BuildSummaryLines(sales []Sale) []string {
  totals := make(map[string]int)
  regions := []string{}
  for _, s := range sales {
    if _, ok := totals[s.Region]; !ok {
      regions = append(regions, s.Region)
    }
    totals[s.Region] += s.Amount
  }
  sort.Strings(regions)
  lines := []string{}
  for _, r := range regions {
    lines = append(lines, fmt.Sprintf("%s: $%d", r, totals[r]))
  }
  return lines
}

func PrintReport(sales []Sale) {
  defer fmt.Println("=== END ===")
  fmt.Println("=== SALES ===")
  for _, line := range BuildSummaryLines(sales) {
    fmt.Println(line)
  }
}

==> main.go <==
package main

func main() {
  sales := []Sale{
    {Region: "west", Amount: 120},
    {Region: "east", Amount: 80},
    {Region: "west", Amount: 30},
    {Region: "north", Amount: 50},
  }
  PrintReport(sales)
}
=== tests
output | Prints sorted regional sales with deferred footer | === SALES ===\neast: $80\nnorth: $50\nwest: $150\n=== END ===
code | Uses map grouping and sort.Strings | /make\s*\(\s*map\[string\]int\s*\)[\s\S]*sort\.Strings/
