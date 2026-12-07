---
title: Hello, Lua
kind: theory_practice
xp: 10
---
=== theory
Lua executes top-to-bottom from the first line of `main.lua` — no `main()` wrapper or semicolons required. Use `print(...)` to output values:
```lua
-- Single-line comment
--[[
  Multi-line comment
]]
print("Hello, Lua!")
print("Score:", 100) -- Prints tab-separated values: Score:	100
```
When you pass multiple comma-separated values to `print(...)`, standard Lua converts each with `tostring` and separates them with a tab (`\t`).
=== task
Write a Lua script that:
1. Includes a `--` comment or `--[[ ... ]]` multi-line comment.
2. Prints `"Lua Ready"` on the first line.
3. Calls `print("Version", 5.4)` on the second line so Lua prints both values tab-separated.
=== hint
Call `print("Lua Ready")` first, then `print("Version", 5.4)` with a comma between `"Version"` and `5.4`.
=== starter
-- Add your comment and print statements below
=== solution
--[[
  First Lua program
]]
print("Lua Ready")
print("Version", 5.4)
=== tests
expr | Prints Lua Ready on line 1 and tab-separated Version 5.4 on line 2 | $logs()[0] === "Lua Ready" && $logs()[1] === "Version\t5.4"
code | Includes a Lua comment | /--/
code | Calls print with comma-separated arguments | /print\s*\(\s*["']Version["']\s*,\s*5\.4\s*\)/
