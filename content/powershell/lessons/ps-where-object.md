---
title: Filtering with Where-Object
kind: theory_practice
xp: 10
---
=== theory
PowerShell pipes **objects**, not plain text. Use `Where-Object` (alias `where` or `?`) to filter objects in the pipeline using `$_` (the current pipeline item):
```powershell
Get-Service | Where-Object { $_.Status -eq "Running" }
```
For simple single-property checks, PowerShell also supports comparison statement syntax without braces:
```powershell
Get-Service | Where-Object Status -eq "Running"
```
=== task
1. Store all running services in `$running` using `Get-Service | Where-Object { $_.Status -eq "Running" }`.
2. Store high-CPU processes (`CPU -gt 10`) in `$busy` using `Get-Process | Where-Object { $_.CPU -gt 10 }`.
3. Output `"Running=$($running.Count) Busy=$($busy.Count)"` and then output `$busy`.
=== hint
Inside the `Where-Object { ... }` scriptblock, reference properties on `$_` such as `$_.Status` and `$_.CPU`.
=== starter
# Filter running services into $running and high-CPU processes into $busy
=== solution
$running = Get-Service | Where-Object { $_.Status -eq "Running" }
$busy = Get-Process | Where-Object { $_.CPU -gt 10 }

Write-Output "Running=$($running.Count) Busy=$($busy.Count)"
$busy
=== tests
includes | Prints Running=3 Busy=2 | Running=3 Busy=2
includes | Includes postgres in busy processes | postgres
includes | Includes node in busy processes | node
expr | $running has 3 items and $busy has 2 items | $var("running").length === 3 && $var("busy").length === 2
code | Uses Where-Object | /\bWhere-Object\b/i
