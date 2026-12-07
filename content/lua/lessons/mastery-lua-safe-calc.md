---
title: Challenge: Safe Config Validator
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine multi-file modules (`require`), `assert`, `error`, `tonumber`, `math.floor`, and `pcall` into a **Safe Config Validator**.
=== task
Complete `config.lua` and `main.lua`:
1. `config.lua`:
   - Return module `M = {}`.
   - `function M.parse_entry(line)`:
     - Extract `key, rawVal` using `string.match(line, "^([%a_]+)%s*=%s*(.+)$")`.
     - `assert(key and rawVal, "malformed line")`.
     - If `key == "workers"`: convert `rawVal` with `tonumber`, assert it is a number and `>= 1`, return `key, math.floor(n)`.
     - Elseif `key == "mode"`: if `rawVal ~= "dev" and rawVal ~= "prod"` then `error("unknown mode")` end; return `key, rawVal`.
     - Else: `error("unknown key: " .. key)`.
2. `main.lua`:
   - Require `config` (`local cfg = require("config")`).
   - Process `lines = { "workers = 4.9", "mode = prod", "workers = 0", "host = localhost" }`.
   - For each line in `ipairs(lines)`, call `local ok, k, v = pcall(cfg.parse_entry, line)`:
     - If `ok`, print `"OK:" .. k .. "=" .. v`.
     - Else print `"ERR:" .. tostring(k)` (remember when `pcall` fails, the 2nd return value is the error message!).
=== hint
`pcall(cfg.parse_entry, line)` returns `(true, key, val)` on success, or `(false, errMsg)` on failure!
=== starter
==> main.lua <==
local cfg = require("config")
local lines = { "workers = 4.9", "mode = prod", "workers = 0", "host = localhost" }

-- Validate each line with pcall(cfg.parse_entry, line) and print OK:... or ERR:...

==> config.lua <==
local M = {}

function M.parse_entry(line)
  -- Parse key = value, validate workers and mode, and return key, parsedValue
end

return M
=== solution
==> main.lua <==
local cfg = require("config")
local lines = { "workers = 4.9", "mode = prod", "workers = 0", "host = localhost" }

for _, line in ipairs(lines) do
  local ok, k, v = pcall(cfg.parse_entry, line)
  if ok then
    print("OK:" .. k .. "=" .. v)
  else
    print("ERR:" .. tostring(k))
  end
end

==> config.lua <==
local M = {}

function M.parse_entry(line)
  local key, rawVal = string.match(line, "^([%a_]+)%s*=%s*(.+)$")
  assert(key and rawVal, "malformed line")
  if key == "workers" then
    local n = tonumber(rawVal)
    assert(n and n >= 1, "workers must be >= 1")
    return key, math.floor(n)
  elseif key == "mode" then
    if rawVal ~= "dev" and rawVal ~= "prod" then
      error("unknown mode")
    end
    return key, rawVal
  else
    error("unknown key: " .. key)
  end
end

return M
=== tests
output | Validates config entries and traps errors with pcall | OK:workers=4\nOK:mode=prod\nERR:workers must be >= 1\nERR:unknown key: host
code | Uses require("config") and pcall | /require\s*\(\s*["']config["']\s*\)[\s\S]*\bpcall\s*\(/
code | Uses assert and error in config.lua | /\bassert\s*\([\s\S]*\berror\s*\(/
