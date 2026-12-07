---
title: Reading a Closure Event Bus
kind: theory_practice
xp: 10
---
=== theory
Lua modules often return factory functions that encapsulate private state inside a **closure** rather than exposing mutable fields directly on a table.
=== task
Read `bus.lua` and `main.lua`, then complete `main.lua`:
1. Create a bus `local eb = make_bus()`.
2. Register two listeners on `"save"`:
   - One that appends `"audit:" .. payload` into `log`.
   - One that appends `"notify:" .. payload` into `log`.
3. Call `local fired = eb.emit("save", "doc-1")`.
4. Print `"fired=" .. fired .. " log=" .. table.concat(log, ",")`.
=== hint
Notice `bus.lua` returns `make_bus` directly as a function (`return make_bus`), and each bus exposes `.on(event, fn)` and `.emit(event, payload)` returning the listener count!
=== starter
==> main.lua <==
local make_bus = require("bus")
local log = {}

-- Create bus, subscribe two "save" listeners, emit "doc-1", and print summary

==> bus.lua <==
local function make_bus()
  local listeners = {}
  return {
    on = function(event, fn)
      listeners[event] = listeners[event] or {}
      table.insert(listeners[event], fn)
    end,
    emit = function(event, payload)
      local list = listeners[event] or {}
      for _, fn in ipairs(list) do
        fn(payload)
      end
      return #list
    end
  }
end

return make_bus
=== solution
==> main.lua <==
local make_bus = require("bus")
local log = {}

local eb = make_bus()
eb.on("save", function(payload)
  table.insert(log, "audit:" .. payload)
end)
eb.on("save", function(payload)
  table.insert(log, "notify:" .. payload)
end)

local fired = eb.emit("save", "doc-1")
print("fired=" .. fired .. " log=" .. table.concat(log, ","))

==> bus.lua <==
local function make_bus()
  local listeners = {}
  return {
    on = function(event, fn)
      listeners[event] = listeners[event] or {}
      table.insert(listeners[event], fn)
    end,
    emit = function(event, payload)
      local list = listeners[event] or {}
      for _, fn in ipairs(list) do
        fn(payload)
      end
      return #list
    end
  }
end

return make_bus
=== tests
output | Registers closure listeners and emits payload | fired=2 log=audit:doc-1,notify:doc-1
code | Subscribes with eb.on and emits | /\.on\s*\([\s\S]*\.emit\s*\(/
