---
title: Variables, local vs Global, and Types
kind: theory_practice
xp: 10
---
=== theory
Variables in Lua are **global** by default unless you prefix them with `local`. Prefer `local` to keep functions and modules clean and fast:
```lua
local name = "Ada"
local level = 3
local active = true
local missing = nil
```
Lua supports **multi-assignment** — all expressions on the right are evaluated before any assignment happens, making swaps effortless:
```lua
local x, y = 10, 20
x, y = y, x -- x is 20, y is 10
```
Inspect any value's runtime type with `type(v)` (`"nil"`, `"boolean"`, `"number"`, `"string"`, `"table"`, `"function"`).
=== task
1. Declare `local hero, hp = "Kael", 100` using multi-assignment.
2. Swap two globals `left = 1` and `right = 2` in a single statement (`left, right = right, left`).
3. Declare `local tag = nil` and print `type(hero) .. ":" .. type(hp) .. ":" .. type(tag)`.
4. Print `hero .. " hp=" .. hp .. " swap=" .. left .. "," .. right`.
=== hint
Use `local hero, hp = "Kael", 100` and `left, right = right, left`. Note that `type(nil)` returns the string `"nil"`.
=== starter
left = 1
right = 2

-- Declare hero, hp, tag, swap left and right, and print both summary lines
=== solution
left = 1
right = 2

local hero, hp = "Kael", 100
left, right = right, left
local tag = nil

print(type(hero) .. ":" .. type(hp) .. ":" .. type(tag))
print(hero .. " hp=" .. hp .. " swap=" .. left .. "," .. right)
=== tests
output | Prints types and swapped values | string:number:nil\nKael hp=100 swap=2,1
expr | Swaps global left and right | $var("left") === 2 && $var("right") === 1
code | Uses local multi-assignment | /\blocal\s+hero\s*,\s*hp\s*=/
code | Uses type() | /\btype\s*\(/
