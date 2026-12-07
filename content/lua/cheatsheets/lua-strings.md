## Strings and Patterns
- Create strings with `"..."`, `'...'`, or multi-line `[[...]]` (which skips an immediate leading newline).
- Strings are 1-based and inclusive: `string.sub("LuaQuest", 1, 3)` returns `"Lua"`.
- Call string library functions as methods with colon syntax: `s:upper()`, `s:lower()`, `s:sub(1, 3)`, `s:rep(3)`.
- Pattern classes: `%a` (letters), `%d` (digits), `%w` (alphanumeric), `%s` (whitespace), with `+`, `*`, `-` (lazy), `?`, and captures `(...)`.
- Use `string.find`, `string.match`, `string.gmatch` (iterator), and `string.gsub` (returns new string and replacement count).
- Format strings with `string.format("%s: %d (%.2f)", name, count, avg)` or `%q` for quoted literals.
