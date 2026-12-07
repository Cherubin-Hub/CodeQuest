---
title: Operator Metamethods (__tostring, __add, __eq)
kind: theory_practice
xp: 10
---
=== theory
Metamethods let tables integrate naturally with Lua operators and `tostring`/`print`:
- `__tostring(self)` controls `tostring(v)` and `print(v)`.
- `__add(a, b)` handles `a + b`.
- `__eq(a, b)` handles `a == b` and `a ~= b`.
```lua
local Vec = {}
Vec.__tostring = function(v) return "(" .. v.x .. "," .. v.y .. ")" end
Vec.__add = function(a, b) return setmetatable({ x = a.x + b.x, y = a.y + b.y }, Vec) end
```
=== task
Define a `Vec` metatable and helper `local function vec(x, y)`:
1. `Vec.__tostring(v)` returns `string.format("Vec(%d,%d)", v.x, v.y)`.
2. `Vec.__add(a, b)` returns `vec(a.x + b.x, a.y + b.y)`.
3. `Vec.__eq(a, b)` returns `a.x == b.x and a.y == b.y`.
4. Create `local a = vec(2, 3)`, `local b = vec(4, 1)`, `local c = a + b`, and `local target = vec(6, 4)`.
5. Print `tostring(c) .. " eq=" .. tostring(c == target)`.
=== hint
Attach `Vec` to every created vector via `setmetatable({ x = x, y = y }, Vec)` inside `vec(x, y)`.
=== starter
local Vec = {}
-- Define __tostring, __add, __eq on Vec

local function vec(x, y)
  return setmetatable({ x = x, y = y }, Vec)
end

local a = vec(2, 3)
local b = vec(4, 1)
local c = a + b
local target = vec(6, 4)
print(tostring(c) .. " eq=" .. tostring(c == target))
=== solution
local Vec = {}
Vec.__tostring = function(v)
  return string.format("Vec(%d,%d)", v.x, v.y)
end
Vec.__add = function(a, b)
  return setmetatable({ x = a.x + b.x, y = a.y + b.y }, Vec)
end
Vec.__eq = function(a, b)
  return a.x == b.x and a.y == b.y
end

local function vec(x, y)
  return setmetatable({ x = x, y = y }, Vec)
end

local a = vec(2, 3)
local b = vec(4, 1)
local c = a + b
local target = vec(6, 4)
print(tostring(c) .. " eq=" .. tostring(c == target))
=== tests
output | Overloads __tostring, __add, and __eq on Vec | Vec(6,4) eq=true
code | Defines __tostring, __add, and __eq | /__tostring[\s\S]*__add[\s\S]*__eq/
