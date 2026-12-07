---
title: Hello, Go
kind: theory_practice
xp: 10
---
=== theory
Every runnable Go program declares `package main`, imports packages like `"fmt"`, and begins execution in `func main()`:
```go
package main

import "fmt"

func main() {
  fmt.Println("Hello, World!")
}
```
Use `fmt.Println(...)` to print a line ending in a newline, or `fmt.Print(...)` to print without adding a newline.
=== task
Inside `func main()`, print two lines:
1. `Go Ready`
2. `Welcome to CodeQuest`
=== hint
Call `fmt.Println("Go Ready")` first and `fmt.Println("Welcome to CodeQuest")` second inside `main()`.
=== starter
package main

import "fmt"

func main() {
  // Print the two welcome lines here
}
=== solution
package main

import "fmt"

func main() {
  fmt.Println("Go Ready")
  fmt.Println("Welcome to CodeQuest")
}
=== tests
output | Prints both welcome lines | Go Ready\nWelcome to CodeQuest
code | Uses fmt.Println inside func main() | /func\s+main\s*\(\s*\)[\s\S]*fmt\.Println\s*\(/
