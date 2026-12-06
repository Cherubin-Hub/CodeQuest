---
title: Throwing Functions and do/catch
kind: theory_practice
xp: 15
---
=== theory
Functions that can fail are marked with `throws`. Inside the function, use `throw` to signal an error. At the call site, wrap `try` inside a `do { ... } catch { ... }` block where `error` holds the thrown error:
```swift
func divide(_ a: Int, by b: Int) throws -> Int {
  if b == 0 { throw "Division by zero" }
  return a / b
}
do {
  print(try divide(10, by: 0))
} catch {
  print("Caught: \(error)")
}
```
=== task
1. Implement `func withdraw(_ amount: Int, balance: Int) throws -> Int`:
   - If `amount <= 0`, `throw "Invalid amount"`.
   - If `amount > balance`, `throw "Insufficient funds"`.
   - Otherwise return `balance - amount`.
2. In the first `do`/`catch` block, call `let rem = try withdraw(30, balance: 100)` and print `"Remaining: \(rem)"`.
3. In the second `do`/`catch` block, call `let _ = try withdraw(200, balance: 100)` and in `catch`, print `"Failed: \(error)"`.
=== hint
Both `do { ... } catch { ... }` blocks ensure the second call's error is caught cleanly without halting the program.
=== starter
func withdraw(_ amount: Int, balance: Int) throws -> Int {
  return balance
}

// Call withdraw(30, balance: 100) and withdraw(200, balance: 100) in do/catch blocks
=== solution
func withdraw(_ amount: Int, balance: Int) throws -> Int {
  if amount <= 0 {
    throw "Invalid amount"
  }
  if amount > balance {
    throw "Insufficient funds"
  }
  return balance - amount
}

do {
  let rem = try withdraw(30, balance: 100)
  print("Remaining: \(rem)")
} catch {
  print("Failed: \(error)")
}

do {
  let _ = try withdraw(200, balance: 100)
} catch {
  print("Failed: \(error)")
}
=== tests
output | Prints Remaining: 70 and Failed: Insufficient funds | Remaining: 70\nFailed: Insufficient funds
code | Marks withdraw as throws | /\bthrows\b/
code | Uses do block | /\bdo\s*\{/
code | Uses catch block | /\bcatch\b/
