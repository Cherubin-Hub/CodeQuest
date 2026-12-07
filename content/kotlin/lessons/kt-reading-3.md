---
title: Reading a Service Interface
kind: theory_practice
xp: 10
---
=== theory
Interfaces decouple pricing or business rules from callers. Read `Pricing.kt` to see the `DiscountRule` contract and `CartLine` model, then implement a new rule in `main.kt`.
=== task
Read `Pricing.kt`, then complete `main.kt`:
1. Implement `class PercentDiscount(val percent: Int) : DiscountRule` where `apply(subtotal: Int)` returns `subtotal - (subtotal * percent) / 100`.
2. Given `lines = listOf(CartLine("Book", 50, 2), CartLine("Pen", 10, 5))`, compute `val subtotal = lines.sumOf { it.lineTotal }` (`150`).
3. Apply `PercentDiscount(20)` and print `"Subtotal=$subtotal Final=${discount.apply(subtotal)}"`.
=== hint
Notice `CartLine` in `Pricing.kt` already provides `val lineTotal: Int get() = unitPrice * qty`.
=== starter
==> Pricing.kt <==
interface DiscountRule {
  fun apply(subtotal: Int): Int
}

data class CartLine(val item: String, val unitPrice: Int, val qty: Int) {
  val lineTotal: Int
    get() = unitPrice * qty
}

==> main.kt <==
// Implement PercentDiscount : DiscountRule

fun main() {
  val lines = listOf(CartLine("Book", 50, 2), CartLine("Pen", 10, 5))
  // Compute subtotal, apply PercentDiscount(20), and print summary
}
=== solution
==> Pricing.kt <==
interface DiscountRule {
  fun apply(subtotal: Int): Int
}

data class CartLine(val item: String, val unitPrice: Int, val qty: Int) {
  val lineTotal: Int
    get() = unitPrice * qty
}

==> main.kt <==
class PercentDiscount(val percent: Int) : DiscountRule {
  override fun apply(subtotal: Int): Int = subtotal - (subtotal * percent) / 100
}

fun main() {
  val lines = listOf(CartLine("Book", 50, 2), CartLine("Pen", 10, 5))
  val subtotal = lines.sumOf { it.lineTotal }
  val discount: DiscountRule = PercentDiscount(20)
  println("Subtotal=$subtotal Final=${discount.apply(subtotal)}")
}
=== tests
output | Applies 20% discount to 150 subtotal | Subtotal=150 Final=120
code | Implements DiscountRule interface | /\bclass\s+PercentDiscount\b[\s\S]*:\s*DiscountRule\b/
