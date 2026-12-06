---
title: Challenge: Safe Transaction Runner
kind: mastery
xp: 25
gems: 5
---
=== theory
Unite `guard`, `throws`, `defer`, `do`/`catch`, and `try?` into a fault-tolerant **Transaction Runner** that always logs an audit trail.
=== task
1. Write `func runTransfer(from: Int, amount: Int) throws -> Int`:
   - Add `defer { print("Audit: amount=\(amount)") }`.
   - `guard amount > 0 else { throw "Non-positive" }`.
   - `guard amount <= from else { throw "Overdraft" }`.
   - Return `from - amount`.
2. Write `func safeAttempt(from: Int, amount: Int) -> String`:
   - Use `do { let left = try runTransfer(from: from, amount: amount); return "OK:\(left)" } catch { return "ERR:\(error)" }`.
3. Print `safeAttempt(from: 100, amount: 40)`, `safeAttempt(from: 100, amount: 150)`, and `try? runTransfer(from: 50, amount: -5)`.
=== hint
Notice `print(try? runTransfer(from: 50, amount: -5))` prints `nil` after the `defer` audit line!
=== starter
func runTransfer(from: Int, amount: Int) throws -> Int {
  return from
}

func safeAttempt(from: Int, amount: Int) -> String {
  return ""
}

print(safeAttempt(from: 100, amount: 40))
print(safeAttempt(from: 100, amount: 150))
print(try? runTransfer(from: 50, amount: -5))
=== solution
func runTransfer(from: Int, amount: Int) throws -> Int {
  defer {
    print("Audit: amount=\(amount)")
  }
  guard amount > 0 else {
    throw "Non-positive"
  }
  guard amount <= from else {
    throw "Overdraft"
  }
  return from - amount
}

func safeAttempt(from: Int, amount: Int) -> String {
  do {
    let left = try runTransfer(from: from, amount: amount)
    return "OK:\(left)"
  } catch {
    return "ERR:\(error)"
  }
}

print(safeAttempt(from: 100, amount: 40))
print(safeAttempt(from: 100, amount: 150))
print(try? runTransfer(from: 50, amount: -5))
=== tests
output | Prints audit trails, OK:60, ERR:Overdraft, and nil | Audit: amount=40\nOK:60\nAudit: amount=150\nERR:Overdraft\nAudit: amount=-5\nnil
code | Uses defer | /\bdefer\b/
code | Uses throws | /\bthrows\b/
code | Uses guard | /\bguard\b/
code | Uses try? | /\btry\?/
