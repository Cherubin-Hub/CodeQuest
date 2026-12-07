---
title: Reading a Metatable Prototype
kind: theory_practice
xp: 10
---
=== theory
When reading metatable-based modules, check `__index`, `__tostring`, and operator metamethods (`__add`, `__eq`) to see how instances behave with operators and `tostring`.
=== task
Read `vec.lua` and `main.lua`, then complete `main.lua`:
1. Create `local origin = vec.new(0, 0)` and `local delta = vec.new(3, 4)`.
2. Compute `local moved = origin + delta + vec.new(3, 4)`.
3. Print `tostring(moved) .. " len=" .. moved:length()`.
=== hint
Notice `vec.lua` exposes `vec.new(x, y)` (returning a `Vec2` metatable instance) plus `__add`, `__tostring`, and `:length()`.
=== starter
==> main.lua <==
local vec = require("vec")

-- Create origin(0,0), delta(3,4), compute moved = origin + delta + vec.new(3,4), and print

==> vec.lua <==
local Vec2 = {}
Vec2.__index = Vec2

function Vec2.new(x, y)
  return setmetatable({ x = x, y = y }, Vec2)
end

function Vec2.__add(a, b)
  return Vec2.new(a.x + b.x, a.y + b.y)
end

function Vec2:__tostring()
  return string.format("(%d,%d)", self.x, self.y)
end

function Vec2:length()
  return math.sqrt(self.x * self.x + self.y * self.y)
end

return Vec2
=== solution
==> main.lua <==
local vec = require("vec")

local origin = vec.new(0, 0)
local delta = vec.new(3, 4)
local moved = origin + delta + vec.new(3, 4)
print(tostring(moved) .. " len=" .. moved:length())

==> vec.lua <==
local Vec2 = {}
Vec2.__index = Vec2

function Vec2.new(x, y)
  return setmetatable({ x = x, y = y }, Vec2)
end

function Vec2.__add(a, b)
  return Vec2.new(a.x + b.x, a.y + b.y)
end

function Vec2:__tostring()
  return string.format("(%d,%d)", self.x, self.y)
end

function Vec2:length()
  return math.sqrt(self.x * self.x + self.y * self.y)
end

return Vec2
=== tests
output | Adds Vec2 instances and prints length | (6,8) len=10
code | Uses vec.new and + operator | /vec\.new[\s\S]*\+/
