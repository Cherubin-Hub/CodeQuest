---
title: Tuples and Multi-Value Returns
kind: theory_practice
xp: 15
---
=== theory
A **tuple** groups multiple values into one lightweight compound value, useful for returning more than one result from a function:
```swift
func httpStatus() -> (code: Int, text: String) {
  return (code: 200, text: "OK")
}
let res = httpStatus()
print(res.code, res.text)
```
You can also access tuple elements by position: `res.0`, `res.1`.
=== task
Write `func minMax(_ nums: [Int]) -> (low: Int, high: Int)`:
1. If `nums.isEmpty`, return `(low: 0, high: 0)`.
2. Otherwise track `var low = nums[0]` and `var high = nums[0]` across `nums` and return `(low: low, high: high)`.
3. Call `let stats = minMax([12, 4, 19, 7])` and print `"Low: \(stats.low), High: \(stats.high)"`.
=== hint
Loop `for n in nums`, updating `if n < low { low = n }` and `if n > high { high = n }`.
=== starter
func minMax(_ nums: [Int]) -> (low: Int, high: Int) {
  return (low: 0, high: 0)
}

let stats = minMax([12, 4, 19, 7])
print("Low: \(stats.low), High: \(stats.high)")
=== solution
func minMax(_ nums: [Int]) -> (low: Int, high: Int) {
  if nums.isEmpty {
    return (low: 0, high: 0)
  }
  var low = nums[0]
  var high = nums[0]
  for n in nums {
    if n < low { low = n }
    if n > high { high = n }
  }
  return (low: low, high: high)
}

let stats = minMax([12, 4, 19, 7])
print("Low: \(stats.low), High: \(stats.high)")
=== tests
output | Prints Low: 4, High: 19 | Low: 4, High: 19
code | Uses labeled tuple low: | /\blow:/
code | Uses labeled tuple high: | /\bhigh:/
expr | Tuple holds [4, 19] | $var("stats")[0] === 4 && $var("stats")[1] === 19
