---
title: Processing CSV Data
kind: theory_practice
xp: 10
---
=== theory
`Import-Csv` parses a CSV file into objects whose properties match the header columns. Filter, transform, and sort them just like any pipeline object, then write the result back with `Export-Csv -NoTypeInformation`:
```powershell
Import-Csv -Path "inventory.csv" |
  Where-Object { $_.Stock -gt 0 } |
  Export-Csv -Path "in_stock.csv" -NoTypeInformation
```
=== setup
==> inventory.csv <==
Sku,Name,Price,Stock
KB-1,Keyboard,80,3
MN-2,Monitor,300,0
MS-3,Mouse,40,5
DK-4,Dock,150,2
=== task
1. Import `"inventory.csv"` using `Import-Csv`.
2. Keep only items where `Stock -gt 0`.
3. Select `Sku`, `Name`, and a calculated `TotalValue` equal to `$_.Price * $_.Stock`.
4. Sort descending by `TotalValue`, store in `$result`, export to `"in_stock.csv"` with `Export-Csv -Path "in_stock.csv" -NoTypeInformation`, and output `$result`.
=== hint
Remember `Select-Object -Property Sku, Name, @{Name="TotalValue"; Expression={$_.Price * $_.Stock}}` before `Sort-Object -Property TotalValue -Descending`.
=== starter
# Import inventory.csv, filter Stock > 0, add TotalValue, sort descending, and export to in_stock.csv
=== solution
$result = Import-Csv -Path "inventory.csv" |
  Where-Object { $_.Stock -gt 0 } |
  Select-Object -Property Sku, Name, @{Name="TotalValue"; Expression={$_.Price * $_.Stock}} |
  Sort-Object -Property TotalValue -Descending

$result | Export-Csv -Path "in_stock.csv" -NoTypeInformation
$result
=== tests
includes | Includes Dock with TotalValue 300 first | Dock
nocode | Does not hardcode Monitor in solution | /Monitor/
expr | Excludes out-of-stock Monitor and sorts descending | $var("result").length === 3 && $var("result")[0].Sku === "DK-4" && $var("result")[0].TotalValue === 300 && $var("result")[2].TotalValue === 200
expr | Writes in_stock.csv with header and 3 rows | $exists("in_stock.csv") && $file("in_stock.csv").trim().split("\n").length === 4
code | Uses Import-Csv and Export-Csv | /\bImport-Csv\b[\s\S]*\bExport-Csv\b/i
