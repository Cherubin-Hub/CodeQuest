---
title: Shaping and Sorting with Select-Object and Sort-Object
kind: theory_practice
xp: 10
---
=== theory
Use `Sort-Object` to order pipeline objects and `Select-Object` to pick properties, slice results (`-First`, `-Last`), or add calculated columns:
```powershell
Get-Process |
  Sort-Object -Property CPU -Descending |
  Select-Object -First 2 -Property ProcessName, @{Name="MemMB"; Expression={[math]::Round($_.WorkingSet64 / 1000000, 0)}}
```
=== task
Build a pipeline starting from `Get-Process`:
1. Sort descending by `CPU` (`Sort-Object -Property CPU -Descending`).
2. Select the top 3 items (`-First 3`) with properties:
   - `ProcessName`
   - `CPU`
   - A calculated property `MemMB` equal to `[math]::Round($_.WorkingSet64 / 1000000, 0)`
3. Store the result in `$top` and output `$top`.
=== hint
Pass `ProcessName, CPU, @{Name="MemMB"; Expression={[math]::Round($_.WorkingSet64 / 1000000, 0)}}` to `Select-Object -First 3 -Property ...`.
=== starter
# Sort Get-Process by CPU descending and select top 3 with MemMB
$top = @()
$top
=== solution
$top = Get-Process | Sort-Object -Property CPU -Descending | Select-Object -First 3 -Property ProcessName, CPU, @{Name="MemMB"; Expression={[math]::Round($_.WorkingSet64 / 1000000, 0)}}
$top
=== tests
includes | Shows MemMB column | MemMB
includes | Top process is postgres (256 MB) | 256
expr | $top has 3 items ordered by CPU descending | $var("top").length === 3 && $var("top")[0].ProcessName === "postgres" && $var("top")[0].MemMB === 256 && $var("top")[2].ProcessName === "dotnet"
code | Uses Sort-Object and Select-Object | /\bSort-Object\b[\s\S]*\bSelect-Object\b/i
