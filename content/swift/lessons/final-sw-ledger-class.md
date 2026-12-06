---
title: Challenge: Shared Ledger Class
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `class` reference semantics, `struct` entries, computed properties, `throws`, and `.filter`/`.reduce` into a **Shared Financial Ledger**.
=== task
1. Define `struct LedgerEntry { var label: String; var amount: Int }`.
2. Define `class Ledger`:
   - `var owner: String` and `var entries: [LedgerEntry]`
   - `init(owner: String)` initializing `self.owner = owner` and `self.entries = []`
   - Computed property `var balance: Int { return entries.reduce(0) { $0 + $1.amount } }`
   - Computed property `var totalCredits: Int { return entries.filter { $0.amount > 0 }.reduce(0) { $0 + $1.amount } }`
   - `func record(label: String, amount: Int) throws`:
     - `guard amount != 0 else { throw "Zero entry not allowed" }`
     - Append `LedgerEntry(label: label, amount: amount)` to `entries`
3. Create `let mainLedger = Ledger(owner: "Studio")` and `let alias = mainLedger`.
4. Record `("Deposit", 500)`, `("Hosting", -80)`, `("Bonus", 120)` via `alias`, and test `( "Noop", 0 )` inside `do/catch`.
5. Print `"Owner=\(mainLedger.owner) Credits=\(mainLedger.totalCredits) Balance=\(mainLedger.balance)"`.
=== hint
Because `Ledger` is a `class`, entries recorded through `alias` appear on `mainLedger`.
=== starter
struct LedgerEntry {
  var label: String
  var amount: Int
}

// Implement class Ledger

let mainLedger = Ledger(owner: "Studio")
let alias = mainLedger

// Record entries through alias and print summary
=== solution
struct LedgerEntry {
  var label: String
  var amount: Int
}

class Ledger {
  var owner: String
  var entries: [LedgerEntry]

  init(owner: String) {
    self.owner = owner
    self.entries = []
  }

  var balance: Int {
    return entries.reduce(0) { $0 + $1.amount }
  }

  var totalCredits: Int {
    return entries.filter { $0.amount > 0 }.reduce(0) { $0 + $1.amount }
  }

  func record(label: String, amount: Int) throws {
    guard amount != 0 else {
      throw "Zero entry not allowed"
    }
    entries.append(LedgerEntry(label: label, amount: amount))
  }
}

let mainLedger = Ledger(owner: "Studio")
let alias = mainLedger

do {
  try alias.record(label: "Deposit", amount: 500)
  try alias.record(label: "Hosting", amount: -80)
  try alias.record(label: "Bonus", amount: 120)
  try alias.record(label: "Noop", amount: 0)
} catch {
  print("Caught: \(error)")
}

print("Owner=\(mainLedger.owner) Credits=\(mainLedger.totalCredits) Balance=\(mainLedger.balance)")
=== tests
output | Catches zero entry and totals credits and balance | Caught: Zero entry not allowed\nOwner=Studio Credits=620 Balance=540
expr | Shares 3 entries between alias and mainLedger | $var("mainLedger").entries.length === 3 && $var("alias").entries.length === 3
code | Defines class Ledger | /\bclass\s+Ledger\b/
code | Defines computed property balance | /\bvar\s+balance\s*:\s*Int\b/
code | Uses throws on record() | /\bthrows\b/
