---
title: Metatables and __index
kind: theory_practice
xp: 10
---
=== theory
A **metatable** customizes how a Lua table behaves using metamethods (`__index`, `__tostring`, `__add`, ...). Attach one with `setmetatable(t, mt)` and inspect it with `getmetatable(t)`.

When you read a missing key `t.k`:
- If `mt.__index` is a **table**, Lua looks up `k` in that fallback table.
- If `mt.__index` is a **function**, Lua calls `mt.__index(t, k)` and returns its result.
=== task
1. Create a defaults table `local defaults = { role = "guest", retries = 3 }`.
2. Create `local user = setmetatable({ name = "Ada" }, { __index = defaults })`.
3. Create a dynamic lookup table `local env = setmetatable({ PORT = "8080" }, { __index = function(_, key) return "MISSING:" .. key end })`.
4. Verify `getmetatable(user).__index == defaults` into `local hasMt = getmetatable(user).__index == defaults`.
5. Print `user.name .. ":" .. user.role .. ":" .. user.retries .. " mt=" .. tostring(hasMt)`.
6. Print `env.PORT .. " " .. env.HOST`.
=== hint
`user.role` falls back to `defaults.role` (`"guest"`), while `env.HOST` triggers the `__index` function and returns `"MISSING:HOST"`.
=== starter
local defaults = { role = "guest", retries = 3 }
-- Attach __index = defaults to user, and function __index to env, then print both lines
=== solution
local defaults = { role = "guest", retries = 3 }
local user = setmetatable({ name = "Ada" }, { __index = defaults })

local env = setmetatable({ PORT = "8080" }, {
  __index = function(_, key)
    return "MISSING:" .. key
  end
})

local hasMt = getmetatable(user).__index == defaults
print(user.name .. ":" .. user.role .. ":" .. user.retries .. " mt=" .. tostring(hasMt))
print(env.PORT .. " " .. env.HOST)
=== tests
output | Resolves table __index, function __index, and getmetatable check | Ada:guest:3 mt=true\n8080 MISSING:HOST
code | Uses setmetatable, getmetatable, and __index | /setmetatable[\s\S]*getmetatable[\s\S]*__index/
