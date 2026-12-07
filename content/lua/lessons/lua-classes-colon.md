---
title: Classes and Colon Method Syntax
kind: theory_practice
xp: 10
---
=== theory
Idiomatic Lua OOP combines a prototype table with `Class.__index = Class` and **colon syntax** (`:`):
- Defining `function Hero:take_hit(dmg)` is sugar for `function Hero.take_hit(self, dmg)`.
- Calling `h:take_hit(15)` is sugar for `h.take_hit(h, 15)` — passing `h` automatically as `self`!
- Defining `function Hero:new(name, hp)` uses `self` as the metatable (`setmetatable(..., self)`), supporting clean subclassing too.
```lua
local Hero = {}
Hero.__index = Hero
function Hero:new(name, hp)
  return setmetatable({ name = name, hp = hp or 100 }, self)
end
```
=== task
1. Define global `Hero = {}` with `Hero.__index = Hero`.
2. Define `function Hero:new(name, hp)` setting `name = name` and `hp = hp or 100`.
3. Define `function Hero:take_hit(dmg)`: subtracts `dmg` from `self.hp` (clamped at `0` minimum: `if self.hp < 0 then self.hp = 0 end`) and returns `self.hp`.
4. Define `function Hero:status()` returning `self.name .. ":" .. self.hp`.
5. Create `local h = Hero:new("Zara", 50)`, call `h:take_hit(20)` and `h:take_hit(45)`, and print `h:status()`.
=== hint
Use `function Hero:new(name, hp)` and `return setmetatable({ name = name, hp = hp or 100 }, self)`.
=== starter
Hero = {}
Hero.__index = Hero

-- Implement Hero:new, Hero:take_hit, and Hero:status

local h = Hero:new("Zara", 50)
h:take_hit(20)
h:take_hit(45)
print(h:status())
=== solution
Hero = {}
Hero.__index = Hero

function Hero:new(name, hp)
  return setmetatable({ name = name, hp = hp or 100 }, self)
end

function Hero:take_hit(dmg)
  self.hp = self.hp - dmg
  if self.hp < 0 then
    self.hp = 0
  end
  return self.hp
end

function Hero:status()
  return self.name .. ":" .. self.hp
end

local h = Hero:new("Zara", 50)
h:take_hit(20)
h:take_hit(45)
print(h:status())
=== tests
output | Updates Hero instance with colon methods and clamps hp at 0 | Zara:0
expr | Creates and mutates a Hero instance via Lua globals | (function(){ var h = $var("Hero"); return !!h; })()
code | Uses __index and colon method definitions | /Hero\.__index\s*=\s*Hero[\s\S]*function\s+Hero:new[\s\S]*function\s+Hero:take_hit/
