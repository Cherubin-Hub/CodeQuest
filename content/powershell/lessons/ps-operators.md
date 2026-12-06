---
title: Comparison and Logical Operators
kind: theory_practice
xp: 10
---
=== theory
Because `>` and `<` are reserved for file redirection in shells, PowerShell uses hyphenated operators for comparisons and logic:
- Equality & ordering: `-eq`, `-ne`, `-gt`, `-ge`, `-lt`, `-le`
- Wildcard matching: `-like` (supports `*` and `?`)
- Boolean logic: `-and`, `-or`, `-not`

```powershell
$ok = ($score -ge 80) -and ($role -like "dev-*")
```
=== task
Given `$cpu = 78` and `$hostName = "prod-web-01"`:
1. Compute `$isHealthy = ($cpu -lt 85) -and ($hostName -like "prod-*")`.
2. Compute `$headroom = 100 - $cpu`.
3. Output `$isHealthy`, then output `"Headroom: $headroom%"`.
=== hint
Use `-lt` and `-like` inside parentheses joined by `-and`, then subtract `$cpu` from `100`.
=== starter
$cpu = 78
$hostName = "prod-web-01"

# Compute $isHealthy and $headroom, then output both
=== solution
$cpu = 78
$hostName = "prod-web-01"

$isHealthy = ($cpu -lt 85) -and ($hostName -like "prod-*")
$headroom = 100 - $cpu

Write-Output $isHealthy
Write-Output "Headroom: $headroom%"
=== tests
output | Prints True and Headroom percentage | True\nHeadroom: 22%
expr | Evaluates $isHealthy as true and $headroom as 22 | $var("isHealthy") === true && $var("headroom") === 22
code | Uses -lt, -like, and -and | /-lt[\s\S]*-and[\s\S]*-like|-like[\s\S]*-and[\s\S]*-lt/i
