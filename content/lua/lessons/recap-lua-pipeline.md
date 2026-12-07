---
title: Recap: Pipeline Helper Library
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine higher-order functions, closures, variadic arguments (`...`), and multiple return values into a reusable data pipeline.
=== task
1. Write `local function filter(list, pred)` returning a new array table of items where `pred(v)` is truthy.
2. Write `local function map(list, fn)` returning a new array table of `fn(v)`.
3. Write `local function make_scaler(factor)` returning a closure `function(x) return x * factor end`.
4. Write `function run_pipeline(threshold, factor, ...)`:
   - Collect variadic numbers via `local nums = {...}`.
   - Keep only items `>= threshold` using `filter`.
   - Scale them with `map(..., make_scaler(factor))`.
   - Return `scaled` AND `#scaled` (two return values!).
5. Call `local out, count = run_pipeline(5, 2, 3, 5, 8, 2, 10)` and print `"count=" .. count .. " values=" .. table.concat(out, ",")`.
=== hint
`filter` keeps `{5, 8, 10}`, then `map` with `make_scaler(2)` produces `{10, 16, 20}` (`count = 3`).
=== starter
local function filter(list, pred)
  -- Return elements matching pred
end

local function map(list, fn)
  -- Return elements transformed by fn
end

local function make_scaler(factor)
  -- Return closure scaling x by factor
end

function run_pipeline(threshold, factor, ...)
  -- Filter >= threshold, scale with make_scaler(factor), return scaled, #scaled
end

local out, count = run_pipeline(5, 2, 3, 5, 8, 2, 10)
print("count=" .. count .. " values=" .. table.concat(out, ","))
=== solution
local function filter(list, pred)
  local res = {}
  for _, v in ipairs(list) do
    if pred(v) then
      table.insert(res, v)
    end
  end
  return res
end

local function map(list, fn)
  local res = {}
  for _, v in ipairs(list) do
    table.insert(res, fn(v))
  end
  return res
end

local function make_scaler(factor)
  return function(x)
    return x * factor
  end
end

function run_pipeline(threshold, factor, ...)
  local nums = {...}
  local kept = filter(nums, function(n) return n >= threshold end)
  local scaled = map(kept, make_scaler(factor))
  return scaled, #scaled
end

local out, count = run_pipeline(5, 2, 3, 5, 8, 2, 10)
print("count=" .. count .. " values=" .. table.concat(out, ","))
=== tests
output | Filters, scales via closure, and prints count and values | count=3 values=10,16,20
expr | Returns scaled list from run_pipeline | $call("run_pipeline", 4, 3, 2, 4, 6).length === 2 && $call("run_pipeline", 4, 3, 2, 4, 6)[1] === 18
code | Uses closures and variadics | /make_scaler[\s\S]*\{\.\.\.\}/
