---
title: Formatting with -f and Format-Table
kind: theory_practice
xp: 10
---
=== theory
Format strings cleanly with the `-f` format operator:
```powershell
"{0:N1}%" -f 98.456              # 98.5%
"{0} ({1})" -f @("web-01", "OK") # web-01 (OK)
```
For object streams, `Format-Table` (alias `ft`) and `Format-List` (alias `fl`) control which columns appear in console output.
=== task
1. Format `$uptime = 99.946` to 2 decimal places using `"{0:N2}%" -f $uptime` into `$pct`.
2. Format `$label = "{0} -> {1}" -f @("SLA", $pct)`.
3. Output `$label`.
4. Pipe `Get-Service | Sort-Object Name` into `Format-Table Name, Status`.
=== hint
Pass `@("SLA", $pct)` as the array right-hand side of `-f` when there are two placeholders `{0}` and `{1}`.
=== starter
$uptime = 99.946
# Format $pct, $label, and display services with Format-Table
=== solution
$uptime = 99.946
$pct = "{0:N2}%" -f $uptime
$label = "{0} -> {1}" -f @("SLA", $pct)

Write-Output $label
Get-Service | Sort-Object Name | Format-Table Name, Status
=== tests
includes | Prints formatted SLA percentage | SLA -> 99.95%
includes | Renders Name and Status table | docker
nocode | Does not include DisplayName in Format-Table | /Format-Table[\s\S]*DisplayName/i
code | Uses -f operator and Format-Table | /-f[\s\S]*\bFormat-Table\b/i
