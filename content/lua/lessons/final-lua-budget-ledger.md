---
title: Final Challenge: Budget Ledger OOP
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine prototype OOP (`__index`, `:new`, colon methods), `__tostring` / `__add` metamethods, `assert`, `pcall`, and `string.format` into a **Budget Ledger**.
=== task
Implement global `Ledger = {}` with `Ledger.__index = Ledger`:
1. `function Ledger:new(name, limit)`:
   - `assert(type(limit) == "number" and limit > 0, "invalid limit")`
   - Return `setmetatable({ name = name, limit = limit, spent = 0 }, self)`.
2. `function Ledger:charge(amount)`:
   - `assert(type(amount) == "number" and amount > 0, "invalid charge")`
   - If `self.spent + amount > self.limit` then `error("over budget: " .. self.name)` end.
   - Add `amount` to `self.spent` and return `self:remaining()`.
3. `function Ledger:remaining()`: returns `self.limit - self.spent`.
4. `function Ledger:__tostring()`: returns `string.format("%s %.2f/%.2f", self.name, self.spent, self.limit)`.
5. `function Ledger.__add(a, b)`: returns a combined `Ledger` named `a.name .. "+" .. b.name` with limit `a.limit + b.limit` and `spent = a.spent + b.spent`.
6. Execute:
   - `local ops = Ledger:new("Ops", 100)` -> `ops:charge(35.5)` -> `local ok, err = pcall(function() ops:charge(80) end)`.
   - `local dev = Ledger:new("Dev", 50)` -> `dev:charge(14.5)`.
   - `local total = ops + dev`.
   - Print `"ERR:" .. tostring(err)` and `tostring(total) .. " rem=" .. string.format("%.2f", total:remaining())`.
=== hint
In `Ledger.__add(a, b)`, create `local res = Ledger:new(a.name .. "+" .. b.name, a.limit + b.limit)`, then set `res.spent = a.spent + b.spent` and return `res`.
=== starter
Ledger = {}
Ledger.__index = Ledger

-- Implement :new, :charge, :remaining, __tostring, and __add

local ops = Ledger:new("Ops", 100)
ops:charge(35.5)
local ok, err = pcall(function() ops:charge(80) end)
local dev = Ledger:new("Dev", 50)
dev:charge(14.5)
local total = ops + dev

print("ERR:" .. tostring(err))
print(tostring(total) .. " rem=" .. string.format("%.2f", total:remaining()))
=== solution
Ledger = {}
Ledger.__index = Ledger

function Ledger:new(name, limit)
  assert(type(limit) == "number" and limit > 0, "invalid limit")
  return setmetatable({ name = name, limit = limit, spent = 0 }, self)
end

function Ledger:charge(amount)
  assert(type(amount) == "number" and amount > 0, "invalid charge")
  if self.spent + amount > self.limit then
    error("over budget: " .. self.name)
  end
  self.spent = self.spent + amount
  return self:remaining()
end

function Ledger:remaining()
  return self.limit - self.spent
end

function Ledger:__tostring()
  return string.format("%s %.2f/%.2f", self.name, self.spent, self.limit)
end

function Ledger.__add(a, b)
  local combined = Ledger:new(a.name .. "+" .. b.name, a.limit + b.limit)
  combined.spent = a.spent + b.spent
  return combined
end

local ops = Ledger:new("Ops", 100)
ops:charge(35.5)
local ok, err = pcall(function() ops:charge(80) end)
local dev = Ledger:new("Dev", 50)
dev:charge(14.5)
local total = ops + dev

print("ERR:" .. tostring(err))
print(tostring(total) .. " rem=" .. string.format("%.2f", total:remaining()))
=== tests
output | Guards over-budget charge with pcall and combines ledgers with __add | ERR:over budget: Ops\nOps+Dev 50.00/150.00 rem=100.00
code | Uses Ledger.__index, __tostring, __add, assert, and pcall | /(?=[\s\S]*Ledger\.__index)(?=[\s\S]*__tostring)(?=[\s\S]*__add)(?=[\s\S]*\bassert\b)(?=[\s\S]*\bpcall\b)/
