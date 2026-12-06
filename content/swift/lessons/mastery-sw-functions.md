---
title: Challenge: Checkout Price Pipeline
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine omitted external labels, default parameter values, `.filter`, and `.reduce` into a reusable **Checkout Pipeline**.
=== task
Implement `func checkoutTotal(_ prices: [Double], minPrice: Double = 5.0, taxRate: Double = 0.1) -> Double`:
1. Filter `prices` to keep only items `>= minPrice`.
2. Sum the kept prices using `.reduce(0.0) { $0 + $1 }`.
3. Return `subtotal * (1.0 + taxRate)`.
4. Compute `let bill = checkoutTotal([2.0, 10.0, 20.0, 4.0])` (`33`) and `let noTax = checkoutTotal([10.0, 15.0], taxRate: 0.0)` (`25`), and print `"\(bill) | \(noTax)"`.
=== hint
Chain `prices.filter { $0 >= minPrice }.reduce(0.0) { $0 + $1 }` and multiply by `(1.0 + taxRate)`.
=== starter
func checkoutTotal(_ prices: [Double], minPrice: Double = 5.0, taxRate: Double = 0.1) -> Double {
  return 0.0
}

let bill = checkoutTotal([2.0, 10.0, 20.0, 4.0])
let noTax = checkoutTotal([10.0, 15.0], taxRate: 0.0)
print("\(bill) | \(noTax)")
=== solution
func checkoutTotal(_ prices: [Double], minPrice: Double = 5.0, taxRate: Double = 0.1) -> Double {
  let subtotal = prices.filter { $0 >= minPrice }.reduce(0.0) { $0 + $1 }
  return subtotal * (1.0 + taxRate)
}

let bill = checkoutTotal([2.0, 10.0, 20.0, 4.0])
let noTax = checkoutTotal([10.0, 15.0], taxRate: 0.0)
print("\(bill) | \(noTax)")
=== tests
output | Prints bill and noTax results | 33 | 25
expr | Computes bill 33 and noTax 25 | $var("bill") === 33 && $var("noTax") === 25
code | Uses filter | /\bfilter\b/
code | Uses reduce | /\breduce\b/
