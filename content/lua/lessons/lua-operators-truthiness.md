---
title: Operators and Truthiness
kind: theory_practice
xp: 10
---
=== theory
Lua has several distinct operators to know:
- `//` is **floor division** (`7 // 2 == 3`), `/` is float division (`7 / 2 == 3.5`), `%` is modulo, and `^` is power (`2 ^ 3 == 8`).
- `~=` means **not equal** (never `!=`).
- `..` concatenates strings (and coerces numbers: `"v" .. 5` -> `"v5"`), while `#` returns string or sequence length (`#"lua"` -> `3`).
- **Truthiness**: ONLY `false` and `nil` are falsy! Both `0` and `""` are **truthy** in Lua.
- `and` / `or` return the deciding operand itself, enabling Lua's default and ternary idioms:
  - `local port = cfgPort or 8080`
  - `local label = ok and "PASS" or "FAIL"`
=== task
1. Compute `local whole = 17 // 5`, `local rem = 17 % 5`, and `local pow2 = 2 ^ 4`.
2. Check Lua truthiness on `0` and `""`:
   - `local zeroCheck = 0 and "truthy" or "falsy"`
   - `local emptyCheck = "" and "truthy" or "falsy"`
   - `local nilCheck = nil or "fallback"`
3. Print `whole .. "," .. rem .. "," .. pow2 .. " #" .. #"Lua5.4"`.
4. Print `zeroCheck .. ":" .. emptyCheck .. ":" .. nilCheck`.
5. Also verify `10 ~= 20` and print `tostring(10 ~= 20)`.
=== hint
In Lua, `0 and "truthy" or "falsy"` evaluates to `"truthy"` because `0` is truthy! Only `false` and `nil` are falsy.
=== starter
-- Compute floor division, modulo, power, truthiness idioms, and ~= check
=== solution
local whole = 17 // 5
local rem = 17 % 5
local pow2 = 2 ^ 4

local zeroCheck = 0 and "truthy" or "falsy"
local emptyCheck = "" and "truthy" or "falsy"
local nilCheck = nil or "fallback"

print(whole .. "," .. rem .. "," .. pow2 .. " #" .. #"Lua5.4")
print(zeroCheck .. ":" .. emptyCheck .. ":" .. nilCheck)
print(tostring(10 ~= 20))
=== tests
output | Prints arithmetic, length, truthiness, and ~= output | 3,2,16 #6\ntruthy:truthy:fallback\ntrue
code | Uses floor division // and power ^ | /\/\/[\s\S]*\^/
code | Uses ~= not-equal operator | /~=/
code | Uses # length operator | /#["']Lua5\.4["']/
