---
title: Numeric for Loops
kind: theory_practice
xp: 10
---
=== theory
Lua's numeric `for` loop counts from `start` to `stop` (both **inclusive**!) with an optional `step` (default `1`):
```lua
for i = 1, 5 do ... end       -- 1, 2, 3, 4, 5
for i = 2, 10, 2 do ... end   -- 2, 4, 6, 8, 10
for i = 5, 1, -1 do ... end   -- 5, 4, 3, 2, 1
```
The loop variable `i` is automatically `local` to the loop body, and the limits are evaluated only once before the loop starts.
=== task
1. Use a numeric `for` loop from `1` to `10` with step `2` (`1, 3, 5, 7, 9`) to accumulate their sum into `local oddSum = 0`.
2. Use a countdown numeric `for` loop from `5` to `1` with step `-1` to collect `"5"`, `"4"`, `"3"`, `"2"`, `"1"` into `local rev = {}`, stopping early with `break` if `i == 2` (so only `5, 4, 3, 2` or stop before inserting `2`? Let's stop after inserting `3`: if `i < 3 then break end`).
3. Print `"oddSum=" .. oddSum .. " top=" .. table.concat(rev, "-")`.
=== hint
Inside the countdown loop `for i = 5, 1, -1 do`, check `if i < 3 then break end` before calling `table.insert(rev, i)`.
=== starter
local oddSum = 0
-- Sum odd numbers 1..9 with numeric for

local rev = {}
-- Count down from 5 to 1 (step -1), break when i < 3, insert into rev

print("oddSum=" .. oddSum .. " top=" .. table.concat(rev, "-"))
=== solution
local oddSum = 0
for i = 1, 10, 2 do
  oddSum = oddSum + i
end

local rev = {}
for i = 5, 1, -1 do
  if i < 3 then
    break
  end
  table.insert(rev, i)
end

print("oddSum=" .. oddSum .. " top=" .. table.concat(rev, "-"))
=== tests
output | Computes odd sum and countdown slice | oddSum=25 top=5-4-3
code | Uses numeric for with step 2 and step -1 | /for\s+\w+\s*=\s*1\s*,\s*10\s*,\s*2[\s\S]*for\s+\w+\s*=\s*5\s*,\s*1\s*,\s*-1/
