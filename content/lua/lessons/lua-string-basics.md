---
title: Strings and Methods
kind: theory_practice
xp: 10
---
=== theory
Strings can use `"..."`, `'...'`, or `[[...]]` for multi-line blocks (Lua automatically skips an immediate newline after `[[`):
```lua
local banner = [[
Line 1
Line 2]]
```
String functions live in `string.*` and can also be called directly as **methods** with a colon `:`!
- `s:len()` / `#s`, `s:upper()`, `s:lower()`, `s:reverse()`, `s:rep(n)`
- `s:sub(i, j)` uses **1-based inclusive** indices (`("abcdef"):sub(2, 4)` -> `"bcd"`, negative indices count from the end: `-1` is the last character).
- Convert with `tonumber("42")` (returns `nil` if invalid) and `tostring(42)`.
=== task
1. Create a multi-line string `local note = [[` with `alpha` on the first line and `beta` on the second line (no trailing newline).
2. Given `local code = "lua-quest-99"`:
   - Slice the first 3 characters in uppercase into `local prefix = code:sub(1, 3):upper()`.
   - Slice the last 2 characters and convert to a number with `tonumber(code:sub(-2))` into `local num`.
   - Build `local sep = ("-"):rep(3)`.
3. Print `prefix .. sep .. (num + 1)`.
4. Print `string.reverse("abc") .. " lines=" .. #note`.
=== hint
`code:sub(-2)` extracts `"99"`, and `tonumber("99") + 1` is `100`. Remember `[[` skips the first newline right after `[[`.
=== starter
local code = "lua-quest-99"
-- Define multi-line note, prefix, num, sep, and print both lines
=== solution
local note = [[
alpha
beta]]

local code = "lua-quest-99"
local prefix = code:sub(1, 3):upper()
local num = tonumber(code:sub(-2))
local sep = ("-"):rep(3)

print(prefix .. sep .. (num + 1))
print(string.reverse("abc") .. " lines=" .. #note)
=== tests
output | Prints formatted string methods and multi-line length | LUA---100\ncba lines=10
code | Uses [[...]] multi-line string | /\[\[/
code | Uses :sub() and tonumber() | /:sub\s*\([\s\S]*\btonumber\s*\(/
