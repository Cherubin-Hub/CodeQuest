---
title: The math Library
kind: theory_practice
xp: 10
---
=== theory
Lua's `math` table provides fast numeric utilities:
- `math.floor(x)` and `math.ceil(x)` round down / up.
- `math.abs(x)` returns magnitude; `math.sqrt(x)` returns square root.
- `math.max(...)` and `math.min(...)` accept any number of arguments.
- `math.type(x)` distinguishes `"integer"`, `"float"`, and `nil` (for non-numbers).
```lua
print(math.floor(4.8), math.ceil(4.2), math.type(42), math.type(4.2))
```
=== task
1. Given `local dx, dy = -3, 4`:
   - Compute `local dist = math.sqrt(dx * dx + dy * dy)`.
   - Compute `local span = math.abs(dx) + math.abs(dy)`.
2. Given `local raw = 17.35`:
   - Compute `local lo = math.floor(raw)` and `local hi = math.ceil(raw)`.
   - Clamp `25` between `10` and `20` using `local clamped = math.min(20, math.max(10, 25))`.
3. Inspect `math.type(10)`, `math.type(10.5)`, and `tostring(math.type("10"))`.
4. Print `dist .. "," .. span .. " " .. lo .. ".." .. hi .. " clamp=" .. clamped`.
5. Print `math.type(10) .. ":" .. math.type(10.5) .. ":" .. tostring(math.type("10"))`.
=== hint
`math.sqrt((-3)^2 + 4^2)` is `5`, and `math.type("10")` returns `nil` because `"10"` is a string, not a number.
=== starter
local dx, dy = -3, 4
local raw = 17.35

-- Compute dist, span, lo, hi, clamped, and print both summary lines
=== solution
local dx, dy = -3, 4
local raw = 17.35

local dist = math.sqrt(dx * dx + dy * dy)
local span = math.abs(dx) + math.abs(dy)
local lo = math.floor(raw)
local hi = math.ceil(raw)
local clamped = math.min(20, math.max(10, 25))

print(dist .. "," .. span .. " " .. lo .. ".." .. hi .. " clamp=" .. clamped)
print(math.type(10) .. ":" .. math.type(10.5) .. ":" .. tostring(math.type("10")))
=== tests
output | Computes math utilities and math.type checks | 5,7 17..18 clamp=20\ninteger:float:nil
code | Uses math.floor, math.ceil, math.abs, math.sqrt, math.min, math.max, and math.type | /(?=[\s\S]*math\.floor)(?=[\s\S]*math\.ceil)(?=[\s\S]*math\.abs)(?=[\s\S]*math\.sqrt)(?=[\s\S]*math\.min)(?=[\s\S]*math\.max)(?=[\s\S]*math\.type)/
