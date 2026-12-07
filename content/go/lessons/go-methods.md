---
title: Methods: Value vs Pointer Receivers
kind: theory_practice
xp: 10
---
=== theory
In Go, you attach methods to any struct type using a **receiver** before the function name:
- **Value receiver** `func (w Wallet) Balance() int` — reads a copy; cannot mutate the caller's struct.
- **Pointer receiver** `func (w *Wallet) Deposit(n int)` — receives `*Wallet` and mutates the caller's struct.

Go automatically takes the address when you call `w.Deposit(50)` on an addressable variable `w`. Implementing `String() string` also teaches `fmt.Println` how to format your type!
=== task
1. Define `type Wallet struct { Owner string; Balance int }`.
2. Add a pointer-receiver method `func (w *Wallet) Deposit(amount int)` that adds `amount` to `w.Balance` when `amount > 0`.
3. Add a pointer-receiver method `func (w *Wallet) Spend(amount int) bool` that subtracts `amount` and returns `true` if `amount > 0 && amount <= w.Balance`, otherwise returns `false`.
4. Add a value-receiver method `func (w Wallet) String() string` returning `fmt.Sprintf("%s:$%d", w.Owner, w.Balance)`.
5. In `main()`:
   - Create `w := Wallet{Owner: "Ada", Balance: 50}`.
   - Call `w.Deposit(30)`, then print `w.Spend(20)`, `w.Spend(100)`, and `w` on two lines:
     - `fmt.Println(w.Spend(20), w.Spend(100))`
     - `fmt.Println(w)`
=== hint
Notice `fmt.Println(w)` automatically invokes your `String() string` method!
=== starter
package main

import "fmt"

type Wallet struct {
  Owner   string
  Balance int
}

// Implement Deposit, Spend, and String methods

func main() {
  w := Wallet{Owner: "Ada", Balance: 50}
  // Deposit 30, print Spend(20) and Spend(100), then print w
  _ = w
}
=== solution
package main

import "fmt"

type Wallet struct {
  Owner   string
  Balance int
}

func (w *Wallet) Deposit(amount int) {
  if amount > 0 {
    w.Balance += amount
  }
}

func (w *Wallet) Spend(amount int) bool {
  if amount > 0 && amount <= w.Balance {
    w.Balance -= amount
    return true
  }
  return false
}

func (w Wallet) String() string {
  return fmt.Sprintf("%s:$%d", w.Owner, w.Balance)
}

func main() {
  w := Wallet{Owner: "Ada", Balance: 50}
  w.Deposit(30)
  fmt.Println(w.Spend(20), w.Spend(100))
  fmt.Println(w)
}
=== tests
output | Mutates balance and uses String() formatter | true false\nAda:$60
code | Uses pointer receiver for mutations and value receiver String() | /func\s*\(\s*w\s+\*Wallet\s*\)\s*Deposit[\s\S]*func\s*\(\s*w\s+Wallet\s*\)\s*String/
