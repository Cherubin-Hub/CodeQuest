---
title: Challenge: Log Line Parser
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `string.gmatch`, `string.match`, `string.gsub`, `tonumber`, and `string.format` to parse and normalize structured log lines.
=== task
Given the multi-line log string `logs`:
```
[WARN] user=ada ms=42
[ERR]  user=lin ms=128
[INFO] user=ada ms=15
```
1. Iterate over each line using `string.gmatch(logs, "[^\n]+")`.
2. On each line, extract `level`, `user`, and `ms` using `string.match(line, "%[(%a+)%]%s+user=(%a+)%s+ms=(%d+)")`.
3. Normalize `user` to uppercase using `:upper()`, convert `ms` to seconds (`tonumber(ms) / 1000`), and format as:
   `string.format("%s:%s=%.3fs", level, user:upper(), tonumber(ms) / 1000)`
4. Also replace `"WARN"` with `"ALERT"` in the formatted output using `string.gsub(..., "WARN", "ALERT")`, and print each formatted line.
=== hint
Wrap `string.gsub(formatted, "WARN", "ALERT")` carefully — remember `string.gsub` returns two values, so assign `local out = string.gsub(...)` (or wrap in parentheses) before printing!
=== starter
local logs = [[
[WARN] user=ada ms=42
[ERR]  user=lin ms=128
[INFO] user=ada ms=15]]

-- Parse each line with gmatch + match, normalize with gsub, and print with string.format
=== solution
local logs = [[
[WARN] user=ada ms=42
[ERR]  user=lin ms=128
[INFO] user=ada ms=15]]

for line in string.gmatch(logs, "[^\n]+") do
  local level, user, ms = string.match(line, "%[(%a+)%]%s+user=(%a+)%s+ms=(%d+)")
  local formatted = string.format("%s:%s=%.3fs", level, user:upper(), tonumber(ms) / 1000)
  local normalized = string.gsub(formatted, "WARN", "ALERT")
  print(normalized)
end
=== tests
output | Parses and formats all 3 log lines with ALERT replacement | ALERT:ADA=0.042s\nERR:LIN=0.128s\nINFO:ADA=0.015s
code | Uses string.gmatch and string.match | /string\.gmatch[\s\S]*string\.match/
code | Uses string.format with %.3f and string.gsub | /%\.3f[\s\S]*string\.gsub/
