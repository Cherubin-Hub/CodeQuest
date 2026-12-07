---
title: Variadic Functions (...)
kind: theory_practice
xp: 10
---
=== theory
A function ending with `...` accepts any number of extra arguments:
- Collect them into a sequence table with `local args = {...}` (best when arguments are non-`nil`).
- Count all arguments — **even trailing `nil`s** — with `select("#", ...)`.
- Slice from index `i` onward with `select(i, ...)`.
```lua
local function join_with(sep, ...)
  local parts = {...}
  return table.concat(parts, sep), select("#", ...)
end
```
=== task
Write a function `summarize(tag, ...)`:
1. Capture the count of variadic arguments with `local n = select("#", ...)`.
2. Collect non-nil arguments into `local args = {...}` and sum numeric values using `ipairs(args)` into `local total = 0`.
3. Also test `select(2, ...)` inside `summarize` or a helper `drop_first(...)` that returns `select(2, ...)`:
   - `local function drop_first(...) return select(2, ...) end`
4. Print `tag .. ":n=" .. n .. " sum=" .. total`.
5. Collect `local rest = { drop_first("skip", "a", "b") }` and print `"rest=" .. table.concat(rest, ",")`.
=== hint
Use `select("#", ...)` to count the varargs even if one is `nil`, and `local args = {...}` to iterate with `ipairs`.
=== starter
local function drop_first(...)
  -- Return arguments starting from position 2
end

function summarize(tag, ...)
  -- Count varargs with select("#", ...), sum them, and return tag .. ":n=" .. n .. " sum=" .. total
end

print(summarize("batch", 10, 20, 30))
local rest = { drop_first("skip", "a", "b") }
print("rest=" .. table.concat(rest, ","))
=== solution
local function drop_first(...)
  return select(2, ...)
end

function summarize(tag, ...)
  local n = select("#", ...)
  local args = {...}
  local total = 0
  for _, v in ipairs(args) do
    total = total + v
  end
  return tag .. ":n=" .. n .. " sum=" .. total
end

print(summarize("batch", 10, 20, 30))
local rest = { drop_first("skip", "a", "b") }
print("rest=" .. table.concat(rest, ","))
=== tests
output | Summarizes variadic args and drops first with select | batch:n=3 sum=60\nrest=a,b
expr | Calls summarize with variable arguments | $call("summarize", "k", 4, 5) === "k:n=2 sum=9"
code | Uses ... and select("#", ...) | /select\s*\(\s*["']#["']\s*,\s*\.\.\.\s*\)/
