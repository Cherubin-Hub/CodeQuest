---
title: Struct Embedding and Promoted Methods
kind: theory_practice
xp: 10
---
=== theory
Go favors **composition** over inheritance. Embedding one struct inside another without a field name **promotes** its fields and methods directly to the outer struct:
```go
type Base struct { ID int }
func (b Base) Tag() string { return fmt.Sprintf("#%d", b.ID) }

type Admin struct {
  Base
  Role string
}

a := Admin{Base: Base{ID: 7}, Role: "owner"}
fmt.Println(a.ID, a.Tag()) // promoted from Base!
```
=== task
1. Define `type Audit struct { CreatedBy string; Version int }` with pointer-receiver method `func (a *Audit) Bump() { a.Version++ }`.
2. Define `type Document struct` that embeds `Audit` and adds `Title string`.
3. In `main()`:
   - Create `doc := Document{Audit: Audit{CreatedBy: "Ada", Version: 1}, Title: "Spec"}`.
   - Call `doc.Bump()` (promoted method!).
   - Print `"Spec v2 by Ada"` using `doc.Title`, promoted `doc.Version`, and promoted `doc.CreatedBy`.
=== hint
Embed `Audit` inside `Document` by writing `Audit` on its own line inside `type Document struct { ... }`.
=== starter
package main

import "fmt"

type Audit struct {
  CreatedBy string
  Version   int
}

func (a *Audit) Bump() {
  a.Version++
}

// Define Document embedding Audit with Title string

func main() {
  // Create Document, call doc.Bump(), and print "<Title> v<Version> by <CreatedBy>"
}
=== solution
package main

import "fmt"

type Audit struct {
  CreatedBy string
  Version   int
}

func (a *Audit) Bump() {
  a.Version++
}

type Document struct {
  Audit
  Title string
}

func main() {
  doc := Document{
    Audit: Audit{CreatedBy: "Ada", Version: 1},
    Title: "Spec",
  }
  doc.Bump()
  fmt.Printf("%s v%d by %s\n", doc.Title, doc.Version, doc.CreatedBy)
}
=== tests
output | Prints Spec v2 by Ada using promoted field and method | Spec v2 by Ada
code | Embeds Audit inside Document and calls promoted Bump() | /type\s+Document\s+struct\s*\{[\s\S]*\bAudit\b[\s\S]*doc\.Bump\s*\(/
