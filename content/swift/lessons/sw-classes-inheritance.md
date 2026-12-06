---
title: Classes, Reference Semantics and Inheritance
kind: theory_practice
xp: 15
---
=== theory
Unlike structs, a `class` is a **reference type**: assigning a class instance to another variable points to the **same** object in memory! Classes also require custom `init(...)` initializers (unless all properties have defaults) and support subclassing with `class Child: Parent` and `override func`.
=== task
1. Define `class Account`:
   - `var owner: String`, `var balance: Int`
   - `init(owner: String, balance: Int)`
   - `func deposit(_ amount: Int)` adding `amount` to `balance`
   - `func summary() -> String` returning `"\(owner): \(balance)"`
2. Define `class SavingsAccount: Account`:
   - `var rate: Int`
   - `init(owner: String, balance: Int, rate: Int)` setting `self.owner`, `self.balance`, and `self.rate`
   - `override func summary() -> String` returning `"\(owner): \(balance) (\(rate)%)"`
3. Create `let acc1 = Account(owner: "Ada", balance: 100)`, `let acc2 = acc1`, call `acc2.deposit(50)`, and create `let sav = SavingsAccount(owner: "Kai", balance: 200, rate: 4)`.
4. Print `acc1.summary()` and `sav.summary()`.
=== hint
Notice `acc2.deposit(50)` updates `acc1.balance` too because `Account` is a `class`.
=== starter
class Account {
  var owner: String
  var balance: Int

  init(owner: String, balance: Int) {
    self.owner = owner
    self.balance = balance
  }

  func deposit(_ amount: Int) {
    // Add amount to balance
  }

  func summary() -> String {
    return "\(owner): \(balance)"
  }
}

// Define SavingsAccount: Account with rate and override func summary()

let acc1 = Account(owner: "Ada", balance: 100)
let acc2 = acc1
acc2.deposit(50)

let sav = SavingsAccount(owner: "Kai", balance: 200, rate: 4)
print(acc1.summary())
print(sav.summary())
=== solution
class Account {
  var owner: String
  var balance: Int

  init(owner: String, balance: Int) {
    self.owner = owner
    self.balance = balance
  }

  func deposit(_ amount: Int) {
    balance += amount
  }

  func summary() -> String {
    return "\(owner): \(balance)"
  }
}

class SavingsAccount: Account {
  var rate: Int

  init(owner: String, balance: Int, rate: Int) {
    self.owner = owner
    self.balance = balance
    self.rate = rate
  }

  override func summary() -> String {
    return "\(owner): \(balance) (\(rate)%)"
  }
}

let acc1 = Account(owner: "Ada", balance: 100)
let acc2 = acc1
acc2.deposit(50)

let sav = SavingsAccount(owner: "Kai", balance: 200, rate: 4)
print(acc1.summary())
print(sav.summary())
=== tests
output | Prints Ada: 150 and Kai: 200 (4%) | Ada: 150\nKai: 200 (4%)
code | Uses class inheritance | /\bclass\s+SavingsAccount\s*:\s*Account\b/
code | Overrides summary() | /\boverride\s+func\b/
expr | Shares reference between acc1 and acc2 | $var("acc1").balance === 150 && $var("acc2").balance === 150
