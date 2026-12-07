---
title: Recap: Embedded Savings Account
kind: mastery
xp: 25
gems: 5
---
=== theory
Unite structs, embedding, pointer receivers, and value formatting into an `Account` + `SavingsAccount` model.
=== task
1. Define `type Account struct { Owner string; Balance float64 }` with:
   - `func (a *Account) Deposit(amount float64)` adding `amount` if `amount > 0`.
   - `func (a *Account) Withdraw(amount float64) bool` subtracting `amount` and returning `true` if `amount > 0 && amount <= a.Balance`, else `false`.
2. Define `type SavingsAccount struct` embedding `Account` and adding `Rate float64`.
   - Add `func (s *SavingsAccount) ApplyInterest()` that multiplies `s.Balance += s.Balance * s.Rate`.
   - Add `func (s SavingsAccount) String() string` returning `fmt.Sprintf("%s: $%.2f (%.0f%%)", s.Owner, s.Balance, s.Rate*100)`.
3. In `main()`:
   - Create `sav := SavingsAccount{Account: Account{Owner: "Grace", Balance: 100.0}, Rate: 0.05}`.
   - Call `sav.Deposit(100.0)`, `sav.ApplyInterest()`, and `ok := sav.Withdraw(50.0)`.
   - Print `ok` and `sav` on two lines (`true` then `Grace: $160.00 (5%)`).
=== hint
Embed `Account` directly inside `SavingsAccount` so `sav.Deposit(...)`, `sav.Withdraw(...)`, `sav.Owner`, and `sav.Balance` are all promoted!
=== starter
package main

import "fmt"

type Account struct {
  Owner   string
  Balance float64
}

// Implement Deposit and Withdraw on *Account

// Define SavingsAccount embedding Account with Rate float64, plus ApplyInterest and String

func main() {
  // Create sav, Deposit(100.0), ApplyInterest(), Withdraw(50.0), and print ok and sav
}
=== solution
package main

import "fmt"

type Account struct {
  Owner   string
  Balance float64
}

func (a *Account) Deposit(amount float64) {
  if amount > 0 {
    a.Balance += amount
  }
}

func (a *Account) Withdraw(amount float64) bool {
  if amount > 0 && amount <= a.Balance {
    a.Balance -= amount
    return true
  }
  return false
}

type SavingsAccount struct {
  Account
  Rate float64
}

func (s *SavingsAccount) ApplyInterest() {
  s.Balance += s.Balance * s.Rate
}

func (s SavingsAccount) String() string {
  return fmt.Sprintf("%s: $%.2f (%.0f%%)", s.Owner, s.Balance, s.Rate*100)
}

func main() {
  sav := SavingsAccount{
    Account: Account{Owner: "Grace", Balance: 100.0},
    Rate:    0.05,
  }
  sav.Deposit(100.0)
  sav.ApplyInterest()
  ok := sav.Withdraw(50.0)
  fmt.Println(ok)
  fmt.Println(sav)
}
=== tests
output | Prints true and formatted SavingsAccount balance | true\nGrace: $160.00 (5%)
code | Uses struct embedding and pointer receivers | /type\s+SavingsAccount\s+struct\s*\{[\s\S]*\bAccount\b[\s\S]*func\s*\(\s*s\s+\*SavingsAccount\s*\)\s*ApplyInterest/
