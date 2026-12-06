---
title: Conditionals, Switch and Try/Catch
kind: theory_practice
xp: 10
---
=== theory
PowerShell provides `if / elseif / else`, pattern-aware `switch` (`-Wildcard` or `-Regex`), and `try / catch / finally` for handling errors cleanly:
```powershell
switch -Wildcard ($code) {
  "5*" { $tier = "ServerError" }
  "4*" { $tier = "ClientError" }
  default { $tier = "OK" }
}
```
Inside `catch`, `$_.Exception.Message` holds the error message.
=== task
1. Given `$code = "503"`, use `switch -Wildcard ($code)` to set `$tier` to `"ServerError"` for `"5*"`, `"ClientError"` for `"4*"`, and `"OK"` for `default`.
2. Wrap `Get-Content -Path "missing.conf" -Raw` in `try { ... } catch { ... }` so that on failure `$fallback` is set to `"DefaultConfig"`.
3. Output `"Tier=$tier Config=$fallback"`.
=== hint
Remember to place `{` on the same line as `switch -Wildcard ($code) {`, `try {`, and `catch {`.
=== starter
$code = "503"
$tier = ""
$fallback = ""

# Write switch -Wildcard and try/catch blocks, then output "Tier=$tier Config=$fallback"
=== solution
$code = "503"
$tier = ""
$fallback = ""

switch -Wildcard ($code) {
  "5*" { $tier = "ServerError" }
  "4*" { $tier = "ClientError" }
  default { $tier = "OK" }
}

try {
  $fallback = Get-Content -Path "missing.conf" -Raw
} catch {
  $fallback = "DefaultConfig"
}

Write-Output "Tier=$tier Config=$fallback"
=== tests
output | Prints Tier=ServerError Config=DefaultConfig | Tier=ServerError Config=DefaultConfig
expr | Sets $tier and $fallback properly | $var("tier") === "ServerError" && $var("fallback") === "DefaultConfig"
code | Uses switch -Wildcard and try/catch | /switch\s+-Wildcard[\s\S]*\btry\b[\s\S]*\bcatch\b/i
