---
title: Structs and Composite Literals
kind: theory_practice
xp: 10
---
=== theory
A **struct** groups related typed fields under one name. You can instantiate a struct with named fields (recommended — omitted fields get zero values) or positional fields:
```go
type User struct {
  Name   string
  Age    int
  Active bool
}

a := User{Name: "Ada", Age: 30}   // Active defaults to false
b := User{"Grace", 42, true}      // positional
```
Print struct field names and values using `fmt.Printf("%+v\n", a)`.
=== task
1. Define `type User struct` with fields `Name string`, `Role string`, and `Level int`.
2. Inside `func main()`:
   - Create `u1 := User{Name: "Ada", Level: 3}` using named fields (`Role` gets zero value `""`).
   - Create `u2 := User{"Grace", "admin", 5}` using positional fields.
   - Update `u1.Role = "editor"`.
   - Print both using `fmt.Printf("%+v\n%+v\n", u1, u2)`.
=== hint
Use `type User struct { Name string; Role string; Level int }` (one field per line).
=== starter
package main

import "fmt"

// Define type User struct

func main() {
  // Create u1 with named fields, u2 positionally, set u1.Role = "editor", and print with %+v
}
=== solution
package main

import "fmt"

type User struct {
  Name  string
  Role  string
  Level int
}

func main() {
  u1 := User{Name: "Ada", Level: 3}
  u2 := User{"Grace", "admin", 5}
  u1.Role = "editor"
  fmt.Printf("%+v\n%+v\n", u1, u2)
}
=== tests
output | Prints both structs with %+v | {Name:Ada Role:editor Level:3}\n{Name:Grace Role:admin Level:5}
code | Defines User struct and uses named + positional literals | /type\s+User\s+struct[\s\S]*User\s*\{\s*Name\s*:[\s\S]*User\s*\{\s*"Grace"/
