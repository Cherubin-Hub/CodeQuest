---
title: Functions and Multiple Return Values
kind: theory_practice
xp: 10
---
=== theory
Define scoped functions with `local function name(...) ... end` (or global `function name(...) ... end`). Missing arguments default to `nil`, so `x = x or default` is the standard default-value idiom.

Lua functions can return **multiple values** with `return a, b`:
```lua
local function minmax(a, b)
  if a < b then return a, b else return b, a end
end
local lo, hi = minmax(9, 4) -- lo=4, hi=9
```
If a multi-return call is the last item in `{ ... }` or `print(...)`, all its return values expand; wrapping `(fn())` in parentheses forces just the first value!
=== task
1. Write a global function `stats(list, label)`:
   - Default `label` to `"items"` (`label = label or "items"`).
   - Compute `local total = 0` and `local best = list[1]` using `ipairs(list)`.
   - Return `label`, `total`, `best` (3 return values!).
2. Call `local tag, sum, top = stats({4, 9, 2}, "scores")`.
3. Call `local onlyTag = (stats({1, 2}))` to force 1 value with parentheses, and also collect `{ stats({3, 7}, "pair") }` into `local packed = { stats({3, 7}, "pair") }`.
4. Print `tag .. ":" .. sum .. ":" .. top`.
5. Print `onlyTag .. " packed=" .. table.concat(packed, ",")`.
=== hint
Return `return label, total, best`. Wrapping `(stats({1, 2}))` in parentheses drops the 2nd and 3rd return values, leaving just `"items"`.
=== starter
function stats(list, label)
  -- Default label to "items", compute total and max (best), and return label, total, best
end

local tag, sum, top = stats({4, 9, 2}, "scores")
local onlyTag = (stats({1, 2}))
local packed = { stats({3, 7}, "pair") }

print(tag .. ":" .. sum .. ":" .. top)
print(onlyTag .. " packed=" .. table.concat(packed, ","))
=== solution
function stats(list, label)
  label = label or "items"
  local total = 0
  local best = list[1]
  for _, v in ipairs(list) do
    total = total + v
    if v > best then
      best = v
    end
  end
  return label, total, best
end

local tag, sum, top = stats({4, 9, 2}, "scores")
local onlyTag = (stats({1, 2}))
local packed = { stats({3, 7}, "pair") }

print(tag .. ":" .. sum .. ":" .. top)
print(onlyTag .. " packed=" .. table.concat(packed, ","))
=== tests
output | Returns and expands multiple values properly | scores:15:9\nitems packed=pair,10,7
expr | Calls stats from JS and gets first return value | $call("stats", [5, 8], "test") === "test"
code | Uses multiple return values | /return\s+label\s*,\s*total\s*,\s*best/
