---
title: Custom Objects
kind: theory_practice
xp: 10
---
=== theory
Unlike hashtables (which are key-value dictionaries), **`[pscustomobject]`** creates structured records with ordered properties that format cleanly into tables and flow naturally through the PowerShell pipeline:
```powershell
$node = [pscustomobject]@{
  Name = "web-01"
  CPU  = 42
}
```
=== task
Create an array `$nodes` containing two `[pscustomobject]` entries:
1. `Name = "web-01"`, `Role = "frontend"`, `CPU = 42`
2. `Name = "db-01"`, `Role = "database"`, `CPU = 81`

Then output `$nodes` so PowerShell renders them as a table.
=== hint
Wrap both `[pscustomobject]@{ ... }` items inside `@( ... )` and finish with `$nodes` or `Write-Output $nodes`.
=== starter
# Build $nodes array of [pscustomobject] items and output it
$nodes = @()
=== solution
$nodes = @(
  [pscustomobject]@{ Name = "web-01"; Role = "frontend"; CPU = 42 }
  [pscustomobject]@{ Name = "db-01"; Role = "database"; CPU = 81 }
)
$nodes
=== tests
includes | Renders Name, Role, CPU headers | Name
includes | Includes web-01 row | web-01
includes | Includes db-01 row | db-01
expr | $nodes contains 2 custom objects | Array.isArray($var("nodes")) && $var("nodes").length === 2 && $var("nodes")[1].CPU === 81
code | Uses [pscustomobject] cast | /\[pscustomobject\]/i
