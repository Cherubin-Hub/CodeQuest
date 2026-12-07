---
title: table.unpack and Custom Sort Comparators
kind: theory_practice
xp: 10
---
=== theory
`table.unpack(t, i, j)` (also `unpack`) expands elements `i..j` of an array table into multiple return values:
```lua
local a, b, c = table.unpack({10, 20, 30})
```
And `table.sort(t, comp)` accepts a comparator function `comp(a, b)` that must return `true` when `a` belongs **before** `b`:
```lua
table.sort(users, function(a, b) return a.score > b.score end)
```
=== task
1. Given `local nums = {5, 1, 9, 3}`:
   - Sort `nums` in **descending** order using `table.sort(nums, function(a, b) return a > b end)`.
   - Unpack the top two elements using `local first, second = table.unpack(nums, 1, 2)`.
   - Unpack a sub-slice (`table.unpack(nums, 2, 4)`) into a new table `local tail = { table.unpack(nums, 2, 4) }`.
2. Print `"top=" .. first .. "," .. second .. " tail=" .. table.concat(tail, "-")`.
=== hint
Notice `{ table.unpack(nums, 2, 4) }` expands all returned values of `table.unpack` into the new table!
=== starter
local nums = {5, 1, 9, 3}
-- Sort descending, unpack top 2, unpack slice 2..4 into tail, and print summary
=== solution
local nums = {5, 1, 9, 3}
table.sort(nums, function(a, b) return a > b end)

local first, second = table.unpack(nums, 1, 2)
local tail = { table.unpack(nums, 2, 4) }

print("top=" .. first .. "," .. second .. " tail=" .. table.concat(tail, "-"))
=== tests
output | Sorts descending and unpacks slices | top=9,5 tail=5-3-1
code | Uses custom table.sort comparator | /table\.sort\s*\(\s*nums\s*,\s*function\s*\(/
code | Uses table.unpack | /table\.unpack\s*\(/
