---
title: Protected Calls with pcall and xpcall
kind: theory_practice
xp: 10
---
=== theory
Lua does not use `try/catch` — it uses **protected calls**:
- `local ok, res = pcall(fn, arg1, arg2)`:
  - If `fn` succeeds, `ok` is `true` and `res` (and any extra returns) are the return values.
  - If `fn` errors, `ok` is `false` and `res` is the error value!
- `local ok, res = xpcall(fn, handler, ...)`:
  - Runs `handler(err)` when an error occurs, transforming the error message before returning `false, transformed`.
=== task
1. Write `local function parse_port(raw)`:
   - Convert with `local n = tonumber(raw)`.
   - `assert(n and n >= 1 and n <= 65535, "bad port")`.
   - Return `math.floor(n)`.
2. Call `local ok1, p1 = pcall(parse_port, "8080")`.
3. Call `local ok2, p2 = pcall(parse_port, "99999")`.
4. Call `local ok3, p3 = xpcall(function() return parse_port("abc") end, function(e) return "ERR[" .. tostring(e) .. "]" end)`.
5. Print `tostring(ok1) .. ":" .. p1`.
6. Print `tostring(ok2) .. ":" .. p2`.
7. Print `tostring(ok3) .. ":" .. p3`.
=== hint
Notice `pcall` forwards extra arguments (`pcall(parse_port, "8080")`), while `xpcall` passes the error to the handler function (`function(e) return "ERR[" .. tostring(e) .. "]" end`).
=== starter
local function parse_port(raw)
  local n = tonumber(raw)
  assert(n and n >= 1 and n <= 65535, "bad port")
  return math.floor(n)
end

-- Run the 2 pcall checks and 1 xpcall check, then print all 3 lines
=== solution
local function parse_port(raw)
  local n = tonumber(raw)
  assert(n and n >= 1 and n <= 65535, "bad port")
  return math.floor(n)
end

local ok1, p1 = pcall(parse_port, "8080")
local ok2, p2 = pcall(parse_port, "99999")
local ok3, p3 = xpcall(
  function() return parse_port("abc") end,
  function(e) return "ERR[" .. tostring(e) .. "]" end
)

print(tostring(ok1) .. ":" .. p1)
print(tostring(ok2) .. ":" .. p2)
print(tostring(ok3) .. ":" .. p3)
=== tests
output | Handles pcall success, pcall failure, and xpcall error handler | true:8080\nfalse:bad port\nfalse:ERR[bad port]
code | Uses pcall and xpcall | /\bpcall\s*\([\s\S]*\bxpcall\s*\(/
