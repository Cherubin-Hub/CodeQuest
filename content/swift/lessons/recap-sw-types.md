---
title: Recap: Cart Item and Shared Wallet
kind: mastery
xp: 20
gems: 4
---
=== theory
Put `struct` value semantics, computed properties, and `class` reference semantics together in a **Cart & Wallet** simulation.
=== task
1. Define `struct CartItem` with `var name: String`, `var price: Int`, `var qty: Int`, and computed `var subtotal: Int { return price * qty }`.
2. Define `class Wallet` with `var owner: String`, `var funds: Int`, `init(owner: String, funds: Int)`, and `func spend(_ amount: Int) -> Bool` (if `amount <= funds`, subtract `amount` from `funds` and return `true`; otherwise return `false`).
3. Create `let item1 = CartItem(name: "Cable", price: 12, qty: 2)` and `var item2 = item1; item2.qty = 3`.
4. Create `let w1 = Wallet(owner: "Sam", funds: 50)`, `let w2 = w1`, and `let paid = w2.spend(item1.subtotal)`.
5. Print `"item1=\(item1.subtotal), item2=\(item2.subtotal), funds=\(w1.funds), paid=\(paid)"`.
=== hint
Because `CartItem` is a `struct`, `item1.subtotal` stays `24` while `item2.subtotal` becomes `36`; because `Wallet` is a `class`, `w2.spend(24)` lowers `w1.funds` to `26`.
=== starter
// Define struct CartItem and class Wallet

let item1 = CartItem(name: "Cable", price: 12, qty: 2)
var item2 = item1
item2.qty = 3

let w1 = Wallet(owner: "Sam", funds: 50)
let w2 = w1
let paid = w2.spend(item1.subtotal)
print("item1=\(item1.subtotal), item2=\(item2.subtotal), funds=\(w1.funds), paid=\(paid)")
=== solution
struct CartItem {
  var name: String
  var price: Int
  var qty: Int

  var subtotal: Int {
    return price * qty
  }
}

class Wallet {
  var owner: String
  var funds: Int

  init(owner: String, funds: Int) {
    self.owner = owner
    self.funds = funds
  }

  func spend(_ amount: Int) -> Bool {
    if amount <= funds {
      funds -= amount
      return true
    }
    return false
  }
}

let item1 = CartItem(name: "Cable", price: 12, qty: 2)
var item2 = item1
item2.qty = 3

let w1 = Wallet(owner: "Sam", funds: 50)
let w2 = w1
let paid = w2.spend(item1.subtotal)
print("item1=\(item1.subtotal), item2=\(item2.subtotal), funds=\(w1.funds), paid=\(paid)")
=== tests
output | Prints item1=24, item2=36, funds=26, paid=true | item1=24, item2=36, funds=26, paid=true
expr | Verifies Wallet mutation and paid flag | $var("w1").funds === 26 && $var("paid") === true
code | Defines struct CartItem | /\bstruct\s+CartItem\b/
code | Defines class Wallet | /\bclass\s+Wallet\b/
