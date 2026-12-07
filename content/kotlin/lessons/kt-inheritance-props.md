---
title: Inheritance, open, and Custom Getters
kind: theory_practice
xp: 10
---
=== theory
In Kotlin, classes and methods are `final` by default. To allow subclassing:
- Mark the base class `open class` and overridable methods `open fun`
- Use `: BaseClass(args)` and `override fun` in subclasses (calling `super.method()` when needed)
- Define **computed properties** with a custom `get()`:
```kotlin
open class Item(val name: String, val price: Int) {
  open val label: String
    get() = "$name ($$price)"
}
```
=== task
1. Define `open class Account(val owner: String, var balance: Int)`:
   - Computed property `open val tier: String get() = if (balance >= 1000) "Gold" else "Standard"`
   - `open fun summary(): String = "$owner [$tier]: $balance"`
2. Define `class SavingsAccount(owner: String, balance: Int, val rate: Double) : Account(owner, balance)`:
   - Override `override fun summary(): String = "${super.summary()} @ ${rate}%"`
3. In `main()`:
   - Create `val basic = Account("Mia", 400)` and `val sav = SavingsAccount("Leo", 1500, 4.5)`.
   - Print `basic.summary()` and `sav.summary()`.
=== hint
Pass `owner, balance` up to `: Account(owner, balance)` and call `super.summary()` inside `SavingsAccount`.
=== starter
open class Account(val owner: String, var balance: Int) {
  // Add computed tier property and open fun summary()
}

// Define SavingsAccount : Account

fun main() {
  // Instantiate basic and sav and print their summaries
}
=== solution
open class Account(val owner: String, var balance: Int) {
  open val tier: String
    get() = if (balance >= 1000) "Gold" else "Standard"

  open fun summary(): String = "$owner [$tier]: $balance"
}

class SavingsAccount(owner: String, balance: Int, val rate: Double) : Account(owner, balance) {
  override fun summary(): String = "${super.summary()} @ ${rate}%"
}

fun main() {
  val basic = Account("Mia", 400)
  val sav = SavingsAccount("Leo", 1500, 4.5)
  println(basic.summary())
  println(sav.summary())
}
=== tests
output | Prints base and overridden summaries with computed tiers | Mia [Standard]: 400\nLeo [Gold]: 1500 @ 4.5%
code | Uses open class, override, and super | /\bopen\s+class\s+Account\b[\s\S]*\boverride\s+fun\s+summary[\s\S]*\bsuper\.summary\b/
code | Uses custom property getter | /\bget\s*\(\s*\)/
