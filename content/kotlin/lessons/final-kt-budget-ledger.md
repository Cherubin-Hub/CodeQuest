---
title: Challenge: Budget Ledger with Interfaces
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `interface`, `enum class`, extension functions, `companion object`, and `try/catch` into a **Budget Ledger**.
=== task
1. Define `enum class TxKind { INCOME, EXPENSE }`.
2. Define `interface Reportable { fun summary(): String }`.
3. Define extension function `fun Int.toDollars(): String = "$$this"`.
4. Define `class BudgetLedger(val owner: String) : Reportable`:
   - `private val balances = mutableListOf<Pair<TxKind, Int>>()`
   - `companion object { fun create(owner: String) = BudgetLedger(owner) }`
   - `fun record(kind: TxKind, amount: Int)`:
     - `require(amount > 0) { "Amount must be positive" }`
     - Append `kind to amount` to `balances`.
   - `fun netBalance(): Int` summing `+amount` for `TxKind.INCOME` and `-amount` for `TxKind.EXPENSE`.
   - `override fun summary(): String = "$owner Net: ${netBalance().toDollars()} (${balances.size} tx)"`.
5. In `main()`:
   - Create `val ledger = BudgetLedger.create("Studio")`.
   - Record `TxKind.INCOME` `500`, `TxKind.EXPENSE` `125`, and attempt `ledger.record(TxKind.EXPENSE, -10)` inside `try/catch (e: IllegalArgumentException)` printing `"Caught: ${e.message}"`.
   - Print `ledger.summary()`.
=== hint
Use `balances.sumOf { (kind, amt) -> if (kind == TxKind.INCOME) amt else -amt }` inside `netBalance()`!
=== starter
enum class TxKind { INCOME, EXPENSE }

interface Reportable {
  fun summary(): String
}

// Add Int.toDollars() extension and class BudgetLedger : Reportable

fun main() {
  // Create ledger, record 500 income & 125 expense, catch -10 error, print summary
}
=== solution
enum class TxKind { INCOME, EXPENSE }

interface Reportable {
  fun summary(): String
}

fun Int.toDollars(): String = "$$this"

class BudgetLedger(val owner: String) : Reportable {
  private val balances = mutableListOf<Pair<TxKind, Int>>()

  companion object {
    fun create(owner: String): BudgetLedger = BudgetLedger(owner)
  }

  fun record(kind: TxKind, amount: Int) {
    require(amount > 0) { "Amount must be positive" }
    balances.add(kind to amount)
  }

  fun netBalance(): Int = balances.sumOf { (kind, amt) ->
    if (kind == TxKind.INCOME) amt else -amt
  }

  override fun summary(): String = "$owner Net: ${netBalance().toDollars()} (${balances.size} tx)"
}

fun main() {
  val ledger = BudgetLedger.create("Studio")
  ledger.record(TxKind.INCOME, 500)
  ledger.record(TxKind.EXPENSE, 125)
  try {
    ledger.record(TxKind.EXPENSE, -10)
  } catch (e: IllegalArgumentException) {
    println("Caught: ${e.message}")
  }
  println(ledger.summary())
}
=== tests
output | Catches invalid amount and prints formatted net balance | Caught: Amount must be positive\nStudio Net: $375 (2 tx)
code | Defines enum, interface, companion object, and extension | /\benum\s+class\s+TxKind\b[\s\S]*\binterface\s+Reportable\b[\s\S]*\bfun\s+Int\.toDollars\b[\s\S]*\bcompanion\s+object\b/
