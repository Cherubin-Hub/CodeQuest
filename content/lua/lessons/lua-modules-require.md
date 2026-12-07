---
title: Multi-File Modules with require
kind: theory_practice
xp: 10
---
=== theory
Lua organizes multi-file projects with `require("modname")`. A module file typically creates a local table `local M = {}`, attaches functions or prototypes to `M`, and ends with `return M` so it never pollutes globals:
```lua
-- mathx.lua
local M = {}
function M.square(n) return n * n end
return M

-- main.lua
local mathx = require("mathx")
print(mathx.square(5))
```
`require` caches the returned value in `package.loaded`, so requiring the same module twice only runs it once.
=== task
Complete both files:
1. `mathx.lua`:
   - Create `local M = {}`.
   - Define `function M.clamp(v, lo, hi)` returning `math.min(hi, math.max(lo, v))`.
   - Define `function M.round_down(v)` returning `math.floor(v)`.
   - Return `M`.
2. `main.lua`:
   - Load `local mathx = require("mathx")`.
   - Print `"clamp=" .. mathx.clamp(15, 0, 10) .. " floor=" .. mathx.round_down(7.9)`.
=== hint
End `mathx.lua` with `return M`, and import it in `main.lua` with `local mathx = require("mathx")` (without `.lua`).
=== starter
==> main.lua <==
-- Require mathx and print clamp(15, 0, 10) and round_down(7.9)

==> mathx.lua <==
local M = {}

-- Define M.clamp(v, lo, hi) and M.round_down(v)

return M
=== solution
==> main.lua <==
local mathx = require("mathx")
print("clamp=" .. mathx.clamp(15, 0, 10) .. " floor=" .. mathx.round_down(7.9))

==> mathx.lua <==
local M = {}

function M.clamp(v, lo, hi)
  return math.min(hi, math.max(lo, v))
end

function M.round_down(v)
  return math.floor(v)
end

return M
=== tests
output | Loads mathx module via require and runs helpers | clamp=10 floor=7
code | Uses require("mathx") | /require\s*\(\s*["']mathx["']\s*\)/
code | Returns module table M | /return\s+M\b/
