---
title: Type Checks and Smart Casts
kind: theory_practice
xp: 10
---
=== theory
Use `is` and `!is` to check a value's runtime type. Inside `if (x is String)` or a `when` branch `is String ->`, Kotlin **smart-casts** `x` automatically so you can call `String` methods without an explicit cast:
```kotlin
fun describe(value: Any?): String = when (value) {
  null -> "Nothing"
  is String -> "Text(${value.length})"
  is Int -> "Int(${value * 2})"
  else -> "Other"
}
```
For uncertain casts, use the safe cast operator `as?`, which returns `null` instead of throwing.
=== task
Write `fun inspectValue(item: Any?): String` using `when (item)`:
- `null` -> `"Empty"`
- `is String` -> `"Str:${item.uppercase()}"`
- `is Int` -> `"Num:${item + 10}"`
- `is Boolean` -> `"Flag:$item"`
- `else` -> `"Other"`

In `main()`, test `inspectValue` with `"kotlin"`, `32`, `true`, and `null` and print each result.
=== hint
In each `is Type ->` branch, `item` is already smart-cast to that type!
=== starter
fun inspectValue(item: Any?): String {
  return ""
}

fun main() {
  for (v in listOf("kotlin", 32, true, null)) {
    println(inspectValue(v))
  }
}
=== solution
fun inspectValue(item: Any?): String {
  return when (item) {
    null -> "Empty"
    is String -> "Str:${item.uppercase()}"
    is Int -> "Num:${item + 10}"
    is Boolean -> "Flag:$item"
    else -> "Other"
  }
}

fun main() {
  for (v in listOf("kotlin", 32, true, null)) {
    println(inspectValue(v))
  }
}
=== tests
output | Smart-casts String, Int, Boolean, and null | Str:KOTLIN\nNum:42\nFlag:true\nEmpty
expr | Handles other values too | $call("inspectValue", 3.5) === "Other" && $call("inspectValue", "hi") === "Str:HI"
code | Uses is type checks inside when | /\bwhen\b[\s\S]*\bis\s+String\b[\s\S]*\bis\s+Int\b/
