---
title: Recap: Bank Account & Ledger
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `data class`, `class`, `init`, computed properties, `companion object`, and `.copy()` into a **Bank Account & Ledger**.
=== task
1. Define `data class Entry(val kind: String, val amount: Int)`.
2. Define `class BankAccount(val holder: String, var balance: Int)`:
   - `val entries = mutableListOf<Entry>()`
   - `val isOverdrawn: Boolean get() = balance < 0`
   - `companion object { fun starter(holder: String) = BankAccount(holder, 50) }`
   - `fun post(entry: Entry)` that appends `entry` to `entries` and adds `entry.amount` (when `kind == "DEPOSIT"`) or subtracts `entry.amount` (when `kind == "WITHDRAW"`) from `balance`.
   - `fun report(): String = "$holder: balance=$balance entries=${entries.size} overdrawn=$isOverdrawn"`
3. In `main()`:
   - Create `val acc = BankAccount.starter("Nora")`.
   - Create `val pay = Entry("DEPOSIT", 100)` and `val bill = pay.copy(kind = "WITHDRAW", amount = 30)`.
   - Post both to `acc` and print `acc.report()`.
=== hint
Inside `post(entry: Entry)`, use `if (entry.kind == "DEPOSIT") balance += entry.amount else balance -= entry.amount`.
=== starter
data class Entry(val kind: String, val amount: Int)

class BankAccount(val holder: String, var balance: Int) {
  // Add entries, isOverdrawn, companion object starter(), post(), and report()
}

fun main() {
  val acc = BankAccount.starter("Nora")
  // Post deposit 100 and copied withdraw 30, then print acc.report()
}
=== solution
data class Entry(val kind: String, val amount: Int)

class BankAccount(val holder: String, var balance: Int) {
  val entries = mutableListOf<Entry>()

  val isOverdrawn: Boolean
    get() = balance < 0

  companion object {
    fun starter(holder: String): BankAccount = BankAccount(holder, 50)
  }

  fun post(entry: Entry) {
    entries.add(entry)
    if (entry.kind == "DEPOSIT") {
      balance += entry.amount
    } else if (entry.kind == "WITHDRAW") {
      balance -= entry.amount
    }
  }

  fun report(): String = "$holder: balance=$balance entries=${entries.size} overdrawn=$isOverdrawn"
}

fun main() {
  val acc = BankAccount.starter("Nora")
  val pay = Entry("DEPOSIT", 100)
  val bill = pay.copy(kind = "WITHDRAW", amount = 30)
  acc.post(pay)
  acc.post(bill)
  println(acc.report())
}
=== tests
output | Prints bank account report after starter, deposit, and withdraw | Nora: balance=120 entries=2 overdrawn=false
code | Uses data class, companion object, and copy() | /\bdata\s+class\s+Entry\b[\s\S]*\bcompanion\s+object\b[\s\S]*\.copy\s*\(/
