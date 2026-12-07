---
title: String Finding, Matching, and gsub
kind: theory_practice
xp: 10
---
=== theory
Lua ships a fast, lightweight **pattern engine** (not full PCRE regex):
- Classes: `%a` (letter), `%d` (digit), `%w` (alphanumeric), `%s` (space), `%p` (punctuation). Quantifiers: `+` (1+), `*` (0+), `-` (0+ lazy), `?` (0/1). Wrap captures in `(...)`.
- `string.find(s, pat)` returns 1-based `startIdx, endIdx` (or `nil`).
- `string.match(s, pat)` returns the captured group(s), or whole match.
- `string.gmatch(s, pat)` returns an iterator for `for` loops!
- `string.gsub(s, pat, repl)` replaces matches (using `%1`, `%2`, or a function) and returns `newStr, count`.
=== task
Given `local raw = "item=bolt qty=12; item=nut qty=30"`:
1. Use `string.find("core-lua-54", "lua")` to capture `local sIdx, eIdx`.
2. Use `string.match("id:404:missing", "id:(%d+):(%a+)")` to capture `local code, status`.
3. Use `string.gmatch(raw, "item=(%a+)")` in a `for name in ... do` loop to collect item names into a table `names`, then join with `table.concat(names, ",")`.
4. Use `string.gsub("a=1 b=2", "(%a+)=(%d+)", "%1:%2")` to capture `local norm, count`.
5. Print `sIdx .. "-" .. eIdx .. " " .. code .. ":" .. status`.
6. Print `table.concat(names, ",") .. " | " .. norm .. " (" .. count .. ")"`.
=== hint
`string.find("core-lua-54", "lua")` returns `6, 8`. `string.gsub` returns two values: the updated string and the replacement count!
=== starter
local raw = "item=bolt qty=12; item=nut qty=30"
-- Use find, match, gmatch, and gsub, then print both summary lines
=== solution
local raw = "item=bolt qty=12; item=nut qty=30"

local sIdx, eIdx = string.find("core-lua-54", "lua")
local code, status = string.match("id:404:missing", "id:(%d+):(%a+)")

local names = {}
for name in string.gmatch(raw, "item=(%a+)") do
  table.insert(names, name)
end

local norm, count = string.gsub("a=1 b=2", "(%a+)=(%d+)", "%1:%2")

print(sIdx .. "-" .. eIdx .. " " .. code .. ":" .. status)
print(table.concat(names, ",") .. " | " .. norm .. " (" .. count .. ")")
=== tests
output | Prints find indices, match captures, gmatch list, and gsub output | 6-8 404:missing\nbolt,nut | a:1 b:2 (2)
code | Uses string.find and string.match | /string\.find\s*\([\s\S]*string\.match\s*\(/
code | Uses string.gmatch and string.gsub | /string\.gmatch\s*\([\s\S]*string\.gsub\s*\(/
