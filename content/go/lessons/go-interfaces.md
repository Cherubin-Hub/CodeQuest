---
title: Implicit Interfaces
kind: theory_practice
xp: 10
---
=== theory
Go interfaces are satisfied **implicitly**: any type that implements all the methods of an interface satisfies it automatically — no `implements` keyword is ever written!
```go
type Summarizer interface {
  Summary() string
}

type Note struct { Text string }
func (n Note) Summary() string { return "Note: " + n.Text }
```
Because `Note` has `Summary() string`, it can be stored in `var s Summarizer = Note{Text: "hi"}` or a `[]Summarizer` slice.
=== task
1. Define `type Summarizer interface { Summary() string }`.
2. Define `type Bug struct { ID int; Title string }` with `func (b Bug) Summary() string` returning `fmt.Sprintf("BUG-%d: %s", b.ID, b.Title)`.
3. Define `type Release struct { Version string }` with `func (r Release) Summary() string` returning `fmt.Sprintf("REL-%s", r.Version)`.
4. Write `printAll(items []Summarizer)` that prints `item.Summary()` on each line.
5. In `main()`, pass `[]Summarizer{Bug{12, "Nil map"}, Release{"1.4.0"}}` to `printAll`.
=== hint
Any struct implementing `Summary() string` can be placed directly inside `[]Summarizer{...}`.
=== starter
package main

import "fmt"

type Summarizer interface {
  Summary() string
}

// Define Bug and Release structs with Summary() string methods

func printAll(items []Summarizer) {
  // Print Summary() for each item
}

func main() {
  // Call printAll with a []Summarizer slice containing Bug and Release
}
=== solution
package main

import "fmt"

type Summarizer interface {
  Summary() string
}

type Bug struct {
  ID    int
  Title string
}

func (b Bug) Summary() string {
  return fmt.Sprintf("BUG-%d: %s", b.ID, b.Title)
}

type Release struct {
  Version string
}

func (r Release) Summary() string {
  return fmt.Sprintf("REL-%s", r.Version)
}

func printAll(items []Summarizer) {
  for _, item := range items {
    fmt.Println(item.Summary())
  }
}

func main() {
  items := []Summarizer{
    Bug{ID: 12, Title: "Nil map"},
    Release{Version: "1.4.0"},
  }
  printAll(items)
}
=== tests
output | Prints BUG-12 and REL-1.4.0 via Summarizer interface | BUG-12: Nil map\nREL-1.4.0
code | Defines Summarizer interface and []Summarizer slice | /type\s+Summarizer\s+interface[\s\S]*\[\]Summarizer/
