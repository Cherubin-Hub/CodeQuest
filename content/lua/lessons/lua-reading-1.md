---
title: Reading a Multi-File Inventory
kind: theory_practice
xp: 10
---
=== theory
When reading an unfamiliar Lua codebase, open the required module files (`models.lua`) first to see what constructors, methods, and fields are exported in the `return` table before writing code in `main.lua`.
=== task
Read `models.lua` and `main.lua`, then complete `main.lua`:
1. Filter `catalog` into `local available = {}` keeping only products where `item.stock > 0`.
2. Sum `item:total_value()` across `available` into `local grandTotal = 0`.
3. Print `string.format("Available: %d, Value: %d", #available, grandTotal)`.
=== hint
Notice `Product:total_value()` in `models.lua` already computes `self.price * self.stock`. Call it using colon syntax `item:total_value()`.
=== starter
==> main.lua <==
local models = require("models")
local catalog = {
  models.Product:new("Keyboard", 80, 2),
  models.Product:new("Monitor", 300, 0),
  models.Product:new("Mouse", 40, 3)
}

-- Filter in-stock items, sum total_value(), and print "Available: X, Value: Y"

==> models.lua <==
local M = {}

local Product = {}
Product.__index = Product

function Product:new(name, price, stock)
  return setmetatable({ name = name, price = price, stock = stock }, self)
end

function Product:total_value()
  return self.price * self.stock
end

M.Product = Product
return M
=== solution
==> main.lua <==
local models = require("models")
local catalog = {
  models.Product:new("Keyboard", 80, 2),
  models.Product:new("Monitor", 300, 0),
  models.Product:new("Mouse", 40, 3)
}

local available = {}
local grandTotal = 0
for _, item in ipairs(catalog) do
  if item.stock > 0 then
    table.insert(available, item)
    grandTotal = grandTotal + item:total_value()
  end
end

print(string.format("Available: %d, Value: %d", #available, grandTotal))

==> models.lua <==
local M = {}

local Product = {}
Product.__index = Product

function Product:new(name, price, stock)
  return setmetatable({ name = name, price = price, stock = stock }, self)
end

function Product:total_value()
  return self.price * self.stock
end

M.Product = Product
return M
=== tests
output | Prints Available: 2, Value: 280 | Available: 2, Value: 280
code | Calls item:total_value() and ipairs | /ipairs\s*\(\s*catalog\s*\)[\s\S]*:total_value\s*\(\s*\)/
