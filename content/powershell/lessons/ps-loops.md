---
title: Loops: foreach, for, while, break and continue
kind: theory_practice
xp: 10
---
=== theory
PowerShell supports three statement loops:
- `foreach ($item in $list) { ... }` iterates collections cleanly
- `for ($i = 1; $i -le 10; $i++) { ... }` handles indexed loops
- `while ($cond) { ... }` loops until a condition becomes false

Use `continue` to skip to the next iteration and `break` to exit early.
=== task
1. Use a `for ($i = 1; $i -le 10; $i++)` loop to accumulate `$sum`:
   - Skip multiples of `3` (`$i % 3 -eq 0`) with `continue`.
   - Add `$i` to `$sum`.
   - Stop the loop with `break` as soon as `$sum -gt 20`.
2. Use a `foreach ($svc in @("api", "db", "cache"))` loop to build `$labels` by appending `"svc-$svc"` to an array.
3. Output `"Sum=$sum Labels=$($labels -join ',')"` .
=== hint
Start with `$sum = 0` and `$labels = @()`. Inside `foreach`, use `$labels += "svc-$svc"`.
=== starter
$sum = 0
$labels = @()

# Write the for loop and foreach loop, then output Sum and Labels
=== solution
$sum = 0
$labels = @()

for ($i = 1; $i -le 10; $i++) {
  if ($i % 3 -eq 0) {
    continue
  }
  $sum += $i
  if ($sum -gt 20) {
    break
  }
}

foreach ($svc in @("api", "db", "cache")) {
  $labels += "svc-$svc"
}

Write-Output "Sum=$sum Labels=$($labels -join ',')"
=== tests
output | Prints Sum=27 and joined service labels | Sum=27 Labels=svc-api,svc-db,svc-cache
expr | Stops at Sum=27 and builds 3 labels | $var("sum") === 27 && $var("labels").length === 3
code | Uses for, foreach, continue, and break | /\bfor\b[\s\S]*\bcontinue\b[\s\S]*\bbreak\b[\s\S]*\bforeach\b/i
