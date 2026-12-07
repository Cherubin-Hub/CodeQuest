---
title: while and repeat ... until Loops
kind: theory_practice
xp: 10
---
=== theory
Lua provides two condition-driven loops:
- `while cond do ... end` tests `cond` before every iteration.
- `repeat ... until cond` runs the body at least once and exits when `cond` becomes truthy. Uniquely in Lua, `local` variables declared inside `repeat` remain visible in the `until` condition!
```lua
local n = 1
repeat
  local doubled = n * 2
  n = doubled
until doubled >= 8
```
Use `break` to exit a loop early.
=== task
1. Use a `while` loop starting at `local energy = 10` that subtracts `3` each step while `energy > 0`, counting steps in `local steps = 0`. If `steps == 2`, `break` early.
2. Use a `repeat ... until` loop starting at `local acc = 1` that declares `local nextVal = acc * 3`, sets `acc = nextVal`, and repeats `until nextVal >= 20`.
3. Print `"while:steps=" .. steps .. " energy=" .. energy`.
4. Print `"repeat:acc=" .. acc`.
=== hint
After 2 iterations (`10 -> 7 -> 4`), `steps` becomes `2` and `break` exits the `while` loop. In `repeat`, `1 -> 3 -> 9 -> 27` stops when `nextVal >= 20`.
=== starter
local energy = 10
local steps = 0
-- Write the while loop with break when steps == 2

local acc = 1
-- Write the repeat ... until loop using a local nextVal inside the body

print("while:steps=" .. steps .. " energy=" .. energy)
print("repeat:acc=" .. acc)
=== solution
local energy = 10
local steps = 0
while energy > 0 do
  energy = energy - 3
  steps = steps + 1
  if steps == 2 then
    break
  end
end

local acc = 1
repeat
  local nextVal = acc * 3
  acc = nextVal
until nextVal >= 20

print("while:steps=" .. steps .. " energy=" .. energy)
print("repeat:acc=" .. acc)
=== tests
output | Runs while with break and repeat-until with body local | while:steps=2 energy=4\nrepeat:acc=27
code | Uses while ... do and break | /\bwhile\b[\s\S]*\bbreak\b/
code | Uses repeat ... until | /\brepeat\b[\s\S]*\buntil\b/
