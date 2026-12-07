---
title: Formatting with string.format
kind: theory_practice
xp: 10
---
=== theory
`string.format(fmt, ...)` builds clean, padded, and precision-controlled strings (just like C's `printf`, and callable with method syntax `fmt:format(...)`):
- `%s`: string (`tostring`)
- `%d`: integer (`%04d` zero-pads to 4 digits)
- `%.2f`: float rounded to 2 decimal places
- `%q`: quoted string literal with safe escapes
```lua
print(string.format("[%03d] %-6s $%.2f", 7, "Pen", 2.5))
-- [007] Pen    $2.50
```
=== task
1. Format an invoice line with `string.format`:
   - Item `"Sensor"`, id `12` formatted as 4 zero-padded digits (`%04d`), unit price `19.5` formatted to 2 decimals (`%.2f`).
   - Pattern: `"[%04d] %s = $%.2f"`.
2. Format a quoted literal using `%q` on `local note = 'ok "v1"'` with `"note=%q"`.
3. Print both formatted lines.
=== hint
Call `string.format("[%04d] %s = $%.2f", 12, "Sensor", 19.5)` and `("note=%q"):format(note)`.
=== starter
local note = 'ok "v1"'
-- Format and print the invoice line and the quoted note line
=== solution
local note = 'ok "v1"'
local line1 = string.format("[%04d] %s = $%.2f", 12, "Sensor", 19.5)
local line2 = ("note=%q"):format(note)

print(line1)
print(line2)
=== tests
output | Prints zero-padded float invoice and quoted literal | [0012] Sensor = $19.50\nnote="ok \"v1\""
code | Uses string.format with %04d and %.2f | /%04d[\s\S]*%\.2f/
code | Uses %q specifier | /%q/
