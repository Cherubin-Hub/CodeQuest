---
title: Reading a Safe Module Pipeline
kind: theory_practice
xp: 10
---
=== theory
Production Lua modules pair pattern-based parsing with `assert` / `error`, leaving the caller (`main.lua`) to decide how to handle failures with `pcall`.
=== task
Read `parser.lua` and `main.lua`, then complete `main.lua`:
1. Loop over `rows` with `ipairs`.
2. Call `local ok, name, total = pcall(parser.parse_order, row)`.
3. If `ok`, accumulate `total` into `revenue` and increment `validCount`.
4. If not `ok`, print `"SKIP:" .. tostring(name)`.
5. At the end, print `string.format("valid=%d revenue=%.2f", validCount, revenue)`.
=== hint
Notice `parser.parse_order(row)` returns two values (`name, qty * unitPrice`) on success! `pcall` returns `(true, name, total)` when it succeeds, or `(false, errMsg)` when it fails.
=== starter
==> main.lua <==
local parser = require("parser")
local rows = { "bolt:3:2.50", "bad-row", "nut:5:1.20" }
local validCount = 0
local revenue = 0

-- Parse each row with pcall, print SKIP:<err> on failure, and print final summary

==> parser.lua <==
local M = {}

function M.parse_order(row)
  local item, qtyStr, priceStr = string.match(row, "^(%a+):(%d+):([%d%.]+)$")
  assert(item and qtyStr and priceStr, "invalid order")
  local qty = tonumber(qtyStr)
  local price = tonumber(priceStr)
  assert(qty and qty > 0, "bad qty")
  assert(price and price >= 0, "bad price")
  return item, qty * price
end

return M
=== solution
==> main.lua <==
local parser = require("parser")
local rows = { "bolt:3:2.50", "bad-row", "nut:5:1.20" }
local validCount = 0
local revenue = 0

for _, row in ipairs(rows) do
  local ok, name, total = pcall(parser.parse_order, row)
  if ok then
    validCount = validCount + 1
    revenue = revenue + total
  else
    print("SKIP:" .. tostring(name))
  end
end

print(string.format("valid=%d revenue=%.2f", validCount, revenue))

==> parser.lua <==
local M = {}

function M.parse_order(row)
  local item, qtyStr, priceStr = string.match(row, "^(%a+):(%d+):([%d%.]+)$")
  assert(item and qtyStr and priceStr, "invalid order")
  local qty = tonumber(qtyStr)
  local price = tonumber(priceStr)
  assert(qty and qty > 0, "bad qty")
  assert(price and price >= 0, "bad price")
  return item, qty * price
end

return M
=== tests
output | Skips invalid row with pcall and totals valid orders | SKIP:invalid order\nvalid=2 revenue=13.50
code | Uses pcall(parser.parse_order, ...) | /pcall\s*\(\s*parser\.parse_order/
