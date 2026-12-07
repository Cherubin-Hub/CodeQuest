---
title: Challenge: Wallet Class with Metamethods
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine prototype OOP (`Wallet.__index = Wallet`, `:new`, `:deposit`, `:withdraw`) with `__tostring` and `__add` metamethods.
=== task
Implement global `Wallet = {}` with `Wallet.__index = Wallet`:
1. `function Wallet:new(owner, balance)` creates `{ owner = owner, balance = balance or 0 }` with metatable `self`.
2. `function Wallet:deposit(amount)`: adds `amount` if `amount > 0` and returns `self.balance`.
3. `function Wallet:withdraw(amount)`: if `amount <= self.balance`, subtracts `amount` and returns `true`; otherwise leaves `self.balance` unchanged and returns `false`.
4. `function Wallet:__tostring()`: returns `string.format("%s($%.2f)", self.owner, self.balance)`.
5. `function Wallet.__add(a, b)`: returns `Wallet:new(a.owner .. "+" .. b.owner, a.balance + b.balance)`.
6. Run:
   - `local w1 = Wallet:new("Ada", 25)` -> `w1:deposit(15)` -> `local ok1 = w1:withdraw(10)` -> `local ok2 = w1:withdraw(50)`.
   - `local w2 = Wallet:new("Lin", 20)` -> `local merged = w1 + w2`.
   - Print `tostring(ok1) .. "," .. tostring(ok2) .. " " .. tostring(merged)`.
=== hint
Remember `__add` is stored on the metatable `Wallet` (`function Wallet.__add(a, b)`), and `merged` calls `Wallet:new(...)` so it inherits `Wallet` as its metatable too!
=== starter
Wallet = {}
Wallet.__index = Wallet

-- Implement :new, :deposit, :withdraw, __tostring, and __add

local w1 = Wallet:new("Ada", 25)
w1:deposit(15)
local ok1 = w1:withdraw(10)
local ok2 = w1:withdraw(50)
local w2 = Wallet:new("Lin", 20)
local merged = w1 + w2

print(tostring(ok1) .. "," .. tostring(ok2) .. " " .. tostring(merged))
=== solution
Wallet = {}
Wallet.__index = Wallet

function Wallet:new(owner, balance)
  return setmetatable({ owner = owner, balance = balance or 0 }, self)
end

function Wallet:deposit(amount)
  if amount > 0 then
    self.balance = self.balance + amount
  end
  return self.balance
end

function Wallet:withdraw(amount)
  if amount <= self.balance then
    self.balance = self.balance - amount
    return true
  end
  return false
end

function Wallet:__tostring()
  return string.format("%s($%.2f)", self.owner, self.balance)
end

function Wallet.__add(a, b)
  return Wallet:new(a.owner .. "+" .. b.owner, a.balance + b.balance)
end

local w1 = Wallet:new("Ada", 25)
w1:deposit(15)
local ok1 = w1:withdraw(10)
local ok2 = w1:withdraw(50)
local w2 = Wallet:new("Lin", 20)
local merged = w1 + w2

print(tostring(ok1) .. "," .. tostring(ok2) .. " " .. tostring(merged))
=== tests
output | Deposits, guards withdraw, merges with __add, and formats with __tostring | true,false Ada+Lin($50.00)
code | Defines __tostring and __add on Wallet | /Wallet\.__tostring|function\s+Wallet:__tostring/
code | Uses setmetatable with Wallet.__index | /Wallet\.__index\s*=\s*Wallet[\s\S]*setmetatable/
