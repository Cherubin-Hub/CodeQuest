---
title: Iterating with ipairs and pairs
kind: theory_practice
xp: 10
---
=== theory
Lua gives you two standard iterators for generic `for` loops:
- `ipairs(t)` iterates consecutive integer keys `1, 2, ...` in order and stops at the first `nil`.
- `pairs(t)` iterates **all** keys (both integer and string/hash keys) in arbitrary order.
```lua
for i, v in ipairs({"a", "b"}) do
  print(i, v)
end
```
When deterministic output is required for a dictionary, collect its keys into an array, call `table.sort(keys)`, and iterate `ipairs(keys)`.
=== task
1. Given `local scores = { 10, 20, 30 }`, sum the values weighted by their 1-based index (`i * v`) using `ipairs(scores)` into `local weighted = 0`.
2. Given `local stock = { apple = 4, banana = 2, cherry = 5 }`:
   - Collect all keys from `stock` using `for k, _ in pairs(stock) do`.
   - Sort the keys with `table.sort(keys)`.
   - Build formatted entries `k .. "=" .. stock[k]` in sorted key order and join them with `", "`.
3. Print `"weighted=" .. weighted`.
4. Print `"stock:" .. table.concat(parts, ", ")`.
=== hint
Use `for i, v in ipairs(scores) do weighted = weighted + i * v end`. For `stock`, collect keys with `pairs`, sort with `table.sort(keys)`, then iterate `for _, k in ipairs(keys) do`.
=== starter
local scores = { 10, 20, 30 }
local stock = { apple = 4, banana = 2, cherry = 5 }

-- Compute weighted sum with ipairs, sort stock keys collected via pairs, and print both lines
=== solution
local scores = { 10, 20, 30 }
local stock = { apple = 4, banana = 2, cherry = 5 }

local weighted = 0
for i, v in ipairs(scores) do
  weighted = weighted + i * v
end

local keys = {}
for k, _ in pairs(stock) do
  table.insert(keys, k)
end
table.sort(keys)

local parts = {}
for _, k in ipairs(keys) do
  table.insert(parts, k .. "=" .. stock[k])
end

print("weighted=" .. weighted)
print("stock:" .. table.concat(parts, ", "))
=== tests
output | Prints weighted ipairs sum and deterministically sorted pairs summary | weighted=140\nstock:apple=4, banana=2, cherry=5
code | Uses ipairs and pairs | /\bipairs\s*\([\s\S]*\bpairs\s*\(/
