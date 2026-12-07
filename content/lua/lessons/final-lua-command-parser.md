---
title: Final Challenge: Command Router & Parser
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `string.match`, `string.gmatch`, closures, and multiple return values into a **Command Router**.
=== task
1. Write `local function parse_cmd(line)`:
   - Match `local cmd, rest = string.match(line, "^(%a+)%s*(.*)$")`.
   - If `not cmd`, return `nil, "empty"`.
   - Collect all space-separated tokens from `rest` using `string.gmatch(rest, "%S+")` into `local args = {}`.
   - Return `cmd:upper()`, `args` (2 return values!).
2. Write `local function make_router(handlers)`:
   - Returns a closure `function(line)` that calls `local cmd, args = parse_cmd(line)`.
   - Looks up `local fn = handlers[cmd]`.
   - If `not fn`, returns `"UNKNOWN:" .. tostring(cmd)`.
   - Otherwise returns `fn(table.unpack(args))`.
3. Create a router with handlers:
   - `ADD = function(a, b) return tostring(tonumber(a) + tonumber(b)) end`
   - `ECHO = function(...) return table.concat({...}, "-") end`
4. Run and print results for `"add 12 8"`, `"echo lua 5 4"`, and `"ping"`.
=== hint
Notice `fn(table.unpack(args))` passes every parsed argument to `ADD` or `ECHO`, where `ECHO` uses `...` to accept any number of words!
=== starter
local function parse_cmd(line)
  -- Return cmd:upper(), args using string.match and string.gmatch
end

local function make_router(handlers)
  -- Return closure routing line to handlers[cmd](table.unpack(args))
end

local dispatch = make_router({
  ADD = function(a, b) return tostring(tonumber(a) + tonumber(b)) end,
  ECHO = function(...) return table.concat({...}, "-") end
})

print(dispatch("add 12 8"))
print(dispatch("echo lua 5 4"))
print(dispatch("ping"))
=== solution
local function parse_cmd(line)
  local cmd, rest = string.match(line, "^(%a+)%s*(.*)$")
  if not cmd then
    return nil, "empty"
  end
  local args = {}
  for tok in string.gmatch(rest, "%S+") do
    table.insert(args, tok)
  end
  return cmd:upper(), args
end

local function make_router(handlers)
  return function(line)
    local cmd, args = parse_cmd(line)
    if not cmd then
      return "ERR:" .. tostring(args)
    end
    local fn = handlers[cmd]
    if not fn then
      return "UNKNOWN:" .. cmd
    end
    return fn(table.unpack(args))
  end
end

local dispatch = make_router({
  ADD = function(a, b) return tostring(tonumber(a) + tonumber(b)) end,
  ECHO = function(...) return table.concat({...}, "-") end
})

print(dispatch("add 12 8"))
print(dispatch("echo lua 5 4"))
print(dispatch("ping"))
=== tests
output | Parses commands, unpacks arguments into closures, and reports unknown | 20\nlua-5-4\nUNKNOWN:PING
code | Uses string.match, string.gmatch, and table.unpack | /string\.match[\s\S]*string\.gmatch[\s\S]*table\.unpack/
