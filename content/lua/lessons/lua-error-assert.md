---
title: Raising Errors with error and assert
kind: theory_practice
xp: 10
---
=== theory
Instead of silent `nil` bugs, Lua raises errors explicitly with `error(msg)` or validates preconditions inline with `assert(cond, msg)`:
```lua
local function divide(a, b)
  assert(type(a) == "number" and type(b) == "number", "numbers required")
  if b == 0 then
    error("division by zero")
  end
  return a / b
end
```
When `cond` is truthy, `assert(cond, msg)` returns its arguments directly; when falsy (`false` or `nil`), it raises `msg`!
=== task
1. Write `function require_positive(label, value)`:
   - Use `assert(type(label) == "string" and #label > 0, "invalid label")`.
   - Use `assert(type(value) == "number", "value must be number")`.
   - If `value <= 0`, call `error("must be positive")`.
   - Otherwise return `label .. "=" .. value`.
2. Print `require_positive("threads", 4)`.
3. Verify invalid inputs with `pcall` and print `"err=" .. tostring(err)` for `require_positive("threads", 0)`.
=== hint
Use `local ok, err = pcall(require_positive, "threads", 0)` so the script catches `"must be positive"` and prints it cleanly.
=== starter
function require_positive(label, value)
  -- Validate label and value with assert(), raise error("must be positive") if value <= 0
end

print(require_positive("threads", 4))
local ok, err = pcall(require_positive, "threads", 0)
print("ok=" .. tostring(ok) .. " err=" .. tostring(err))
=== solution
function require_positive(label, value)
  assert(type(label) == "string" and #label > 0, "invalid label")
  assert(type(value) == "number", "value must be number")
  if value <= 0 then
    error("must be positive")
  end
  return label .. "=" .. value
end

print(require_positive("threads", 4))
local ok, err = pcall(require_positive, "threads", 0)
print("ok=" .. tostring(ok) .. " err=" .. tostring(err))
=== tests
output | Passes valid input and traps error on non-positive value | threads=4\nok=false err=must be positive
expr | Returns formatted string for valid input | $call("require_positive", "cpu", 8) === "cpu=8"
code | Uses assert, error, and type | /(?=[\s\S]*\bassert\s*\()(?=[\s\S]*\berror\s*\()(?=[\s\S]*\btype\s*\()/
