---
title: Final Challenge: Warehouse Stock Tracker
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine dictionary tables, `pairs`, `table.sort`, `assert`, `error`, and `pcall` to track and audit warehouse stock.
=== task
Implement global `Inventory = {}`:
1. `Inventory.items = { bolt = 10, nut = 4 }`
2. `function Inventory.add(sku, qty)`:
   - `assert(type(sku) == "string" and #sku > 0, "bad sku")`
   - `assert(type(qty) == "number" and qty > 0, "bad qty")`
   - Add `qty` to `Inventory.items[sku]` (initializing to `0` if absent: `(Inventory.items[sku] or 0) + qty`).
3. `function Inventory.take(sku, qty)`:
   - `assert(type(qty) == "number" and qty > 0, "bad qty")`
   - `local cur = Inventory.items[sku] or 0`
   - If `qty > cur` then `error("out of stock: " .. sku)` end.
   - Subtract `qty` (`Inventory.items[sku] = cur - qty`).
4. `function Inventory.summary()`:
   - Collect keys via `pairs(Inventory.items)`, sort keys with `table.sort`, format `"sku=qty"` for each, and return `table.concat(parts, ", ")`.
5. Run:
   - `Inventory.add("washer", 6)`
   - `Inventory.take("bolt", 3)`
   - `local ok, err = pcall(Inventory.take, "nut", 10)`
   - Print `"ERR:" .. tostring(err)`
   - Print `Inventory.summary()`
=== hint
Remember `Inventory.items[sku] = (Inventory.items[sku] or 0) + qty` handles both new SKUs like `"washer"` and existing SKUs cleanly.
=== starter
Inventory = {
  items = { bolt = 10, nut = 4 }
}

-- Implement Inventory.add, Inventory.take, and Inventory.summary

Inventory.add("washer", 6)
Inventory.take("bolt", 3)
local ok, err = pcall(Inventory.take, "nut", 10)
print("ERR:" .. tostring(err))
print(Inventory.summary())
=== solution
Inventory = {
  items = { bolt = 10, nut = 4 }
}

function Inventory.add(sku, qty)
  assert(type(sku) == "string" and #sku > 0, "bad sku")
  assert(type(qty) == "number" and qty > 0, "bad qty")
  Inventory.items[sku] = (Inventory.items[sku] or 0) + qty
end

function Inventory.take(sku, qty)
  assert(type(qty) == "number" and qty > 0, "bad qty")
  local cur = Inventory.items[sku] or 0
  if qty > cur then
    error("out of stock: " .. sku)
  end
  Inventory.items[sku] = cur - qty
end

function Inventory.summary()
  local keys = {}
  for k, _ in pairs(Inventory.items) do
    table.insert(keys, k)
  end
  table.sort(keys)
  local parts = {}
  for _, k in ipairs(keys) do
    table.insert(parts, k .. "=" .. Inventory.items[k])
  end
  return table.concat(parts, ", ")
end

Inventory.add("washer", 6)
Inventory.take("bolt", 3)
local ok, err = pcall(Inventory.take, "nut", 10)
print("ERR:" .. tostring(err))
print(Inventory.summary())
=== tests
output | Audits stock, traps out of stock via pcall, and sorts summary | ERR:out of stock: nut\nbolt=7, nut=4, washer=6
expr | Exposes updated Inventory.items table | $var("Inventory").items.bolt === 7 && $var("Inventory").items.washer === 6
code | Uses pairs, table.sort, assert, error, and pcall | /(?=[\s\S]*\bpairs\b)(?=[\s\S]*table\.sort)(?=[\s\S]*\bassert\b)(?=[\s\S]*\berror\b)(?=[\s\S]*\bpcall\b)/
