---
title: First-Class Functions and Closures
kind: theory_practice
xp: 10
---
=== theory
Functions in Lua are **first-class values**: you can store them in variables or tables, pass them to other functions, and return them as **closures** that remember enclosing `local` variables ("upvalues"):
```lua
local function make_counter(start)
  local n = start or 0
  return function(step)
    n = n + (step or 1)
    return n
  end
end
```
Each call to `make_counter` creates an independent `n`!
=== task
1. Write `local function make_counter(start, step)`:
   - Keeps `local count = start or 0` and `local delta = step or 1`.
   - Returns an anonymous closure `function() ... end` that increments `count` by `delta` and returns the new `count`.
2. Write `local function apply_twice(fn, x)` returning `fn(fn(x))`.
3. Create `local c1 = make_counter(10, 5)` and `local c2 = make_counter(0, 1)`.
4. Print `c1() .. "," .. c1() .. " | " .. c2()`.
5. Print `"twice=" .. apply_twice(function(n) return n * 3 end, 2)`.
=== hint
`c1()` advances `10 -> 15 -> 20`, while `c2()` stays independent (`0 -> 1`). `apply_twice` computes `((2 * 3) * 3) = 18`.
=== starter
local function make_counter(start, step)
  -- Return a closure that increments count by step and returns count
end

local function apply_twice(fn, x)
  -- Return fn(fn(x))
end

local c1 = make_counter(10, 5)
local c2 = make_counter(0, 1)
print(c1() .. "," .. c1() .. " | " .. c2())
print("twice=" .. apply_twice(function(n) return n * 3 end, 2))
=== solution
local function make_counter(start, step)
  local count = start or 0
  local delta = step or 1
  return function()
    count = count + delta
    return count
  end
end

local function apply_twice(fn, x)
  return fn(fn(x))
end

local c1 = make_counter(10, 5)
local c2 = make_counter(0, 1)
print(c1() .. "," .. c1() .. " | " .. c2())
print("twice=" .. apply_twice(function(n) return n * 3 end, 2))
=== tests
output | Runs independent closures and higher-order apply_twice | 15,20 | 1\ntwice=18
code | Returns anonymous function closure | /return\s+function\s*\(/
