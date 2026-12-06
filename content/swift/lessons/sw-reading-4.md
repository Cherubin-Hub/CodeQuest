---
title: Hardening a Throwing Pipeline
kind: theory_practice
xp: 15
---
=== theory
When auditing a Swift data pipeline, make sure bad inputs fail explicitly via `throws` and callers catch errors per item so one bad record doesn't abort the whole batch.
=== task
Read `Validator.swift` and `main.swift`:
1. In `Validator.swift`, update `parsePort(_ raw: Int) throws -> Int` to `guard raw >= 1 && raw <= 65535 else { throw "Invalid port \(raw)" }` and return `raw`.
2. In `main.swift`, loop `for p in inputs`, call `try parsePort(p)` inside `do { ... } catch { ... }`, appending valid ports to `validPorts` and printing `"Rejected: \(error)"` on errors.
3. At the end of `main.swift`, print `"Valid: \(validPorts.count)"`.
=== hint
Wrap the `try parsePort(p)` call inside the `for` loop with `do { ... } catch { ... }` so the loop continues after an invalid port.
=== starter
==> Validator.swift <==
func parsePort(_ raw: Int) throws -> Int {
  return raw
}

==> main.swift <==
let inputs = [80, 0, 443, 70000]
var validPorts: [Int] = []

// Validate each port with do/catch and print final Valid count
=== solution
==> Validator.swift <==
func parsePort(_ raw: Int) throws -> Int {
  guard raw >= 1 && raw <= 65535 else {
    throw "Invalid port \(raw)"
  }
  return raw
}

==> main.swift <==
let inputs = [80, 0, 443, 70000]
var validPorts: [Int] = []

for p in inputs {
  do {
    let port = try parsePort(p)
    validPorts.append(port)
  } catch {
    print("Rejected: \(error)")
  }
}

print("Valid: \(validPorts.count)")
=== tests
output | Logs rejected ports and counts 2 valid ports | Rejected: Invalid port 0\nRejected: Invalid port 70000\nValid: 2
code | Uses guard validation | /\bguard\b/
code | Throws validation error | /\bthrow\b/
code | Uses do/catch block | /\bdo\s*\{/
expr | Keeps validPorts [80, 443] | $var("validPorts").length === 2 && $var("validPorts")[0] === 80 && $var("validPorts")[1] === 443
