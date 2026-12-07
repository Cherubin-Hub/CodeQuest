---
title: Pairs, Triples, and Destructuring
kind: theory_practice
xp: 10
---
=== theory
When you want to return or store 2 or 3 values together without creating a class, use `Pair` or `Triple`:
```kotlin
val coord = "NYC" to 40.7          // Pair<String, Double>
val rgb = Triple(255, 128, 0)      // Triple<Int, Int, Int>
val (city, lat) = coord            // destructuring!
```
You can also destructure inside `for` loops over maps (`for ((k, v) in map)`) or `.withIndex()` (`for ((i, item) in list.withIndex())`).
=== task
Write `fun minMax(nums: List<Int>): Pair<Int, Int>` returning `Pair(nums.minOrNull() ?: 0, nums.maxOrNull() ?: 0)`.
In `main()`:
1. Destructure `val (low, high) = minMax(listOf(14, 3, 27, 9))`.
2. Create `val box = Triple("Crate", 12, true)` and destructure `val (label, qty, _) = box` (ignoring the third field with `_`).
3. Print `"Min=$low Max=$high"` and `"Item=$label Qty=$qty"`.
=== hint
Return `Pair(nums.minOrNull() ?: 0, nums.maxOrNull() ?: 0)` (or `(nums.minOrNull() ?: 0) to (nums.maxOrNull() ?: 0)`).
=== starter
fun minMax(nums: List<Int>): Pair<Int, Int> {
  return Pair(0, 0)
}

fun main() {
  // Destructure minMax and Triple, then print both lines
}
=== solution
fun minMax(nums: List<Int>): Pair<Int, Int> {
  return Pair(nums.minOrNull() ?: 0, nums.maxOrNull() ?: 0)
}

fun main() {
  val (low, high) = minMax(listOf(14, 3, 27, 9))
  val box = Triple("Crate", 12, true)
  val (label, qty, _) = box
  println("Min=$low Max=$high")
  println("Item=$label Qty=$qty")
}
=== tests
output | Prints destructured Pair and Triple values | Min=3 Max=27\nItem=Crate Qty=12
expr | minMax works on other lists | $call("minMax", [5, 1, 9]).first === 1 && $call("minMax", [5, 1, 9]).second === 9
code | Uses destructuring declarations | /val\s*\([^)]+\)\s*=/
