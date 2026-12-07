---
title: Classes, Primary Constructors, and init
kind: theory_practice
xp: 10
---
=== theory
In Kotlin, a class's **primary constructor** sits right in the header, and `val` / `var` parameters automatically become properties:
```kotlin
class Counter(val name: String, var value: Int = 0) {
  init {
    require(name.isNotBlank()) { "Name required" }
  }
  fun step(by: Int = 1) {
    value += by
  }
}
```
`init` blocks run immediately when an instance is created.
=== task
1. Define `class Wallet(val owner: String, var balance: Int = 0)`:
   - In `init`, if `balance < 0`, reset `balance = 0`.
   - Add `fun deposit(amount: Int)` that adds `amount` to `balance` when `amount > 0`.
   - Add `fun withdraw(amount: Int): Boolean` that subtracts `amount` and returns `true` if `amount in 1..balance`, otherwise returns `false`.
2. In `main()`:
   - Create `val w = Wallet("Ada", 100)`.
   - Call `w.deposit(50)`, `val ok1 = w.withdraw(40)`, `val ok2 = w.withdraw(500)`.
   - Print `"${w.owner}: ${w.balance} ($ok1, $ok2)"`.
=== hint
Use `if (amount in 1..balance) { balance -= amount; return true } else return false`.
=== starter
class Wallet(val owner: String, var balance: Int = 0) {
  // Add init block, deposit, and withdraw
}

fun main() {
  val w = Wallet("Ada", 100)
  // Deposit 50, withdraw 40 and 500, and print summary
}
=== solution
class Wallet(val owner: String, var balance: Int = 0) {
  init {
    if (balance < 0) {
      balance = 0
    }
  }

  fun deposit(amount: Int) {
    if (amount > 0) {
      balance += amount
    }
  }

  fun withdraw(amount: Int): Boolean {
    if (amount in 1..balance) {
      balance -= amount
      return true
    }
    return false
  }
}

fun main() {
  val w = Wallet("Ada", 100)
  w.deposit(50)
  val ok1 = w.withdraw(40)
  val ok2 = w.withdraw(500)
  println("${w.owner}: ${w.balance} ($ok1, $ok2)")
}
=== tests
output | Deposits, validates withdrawals, and prints balance | Ada: 110 (true, false)
code | Uses class primary constructor and init | /\bclass\s+Wallet\s*\([\s\S]*\binit\s*\{/
