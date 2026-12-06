---
title: Challenge: Sales Aggregation Pipeline
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `Import-Csv`, calculated properties, `Group-Object`, `Measure-Object`, `Sort-Object`, and `ConvertTo-Json` to transform raw transactions into an executive summary.
=== setup
==> sales.csv <==
OrderId,Region,Product,Qty,Price,Status
1,APAC,Router,2,120,Completed
2,EMEA,Switch,1,300,Cancelled
3,APAC,Cable,5,20,Completed
4,AMER,Router,3,120,Completed
5,EMEA,Router,2,120,Completed
=== task
1. Import `"sales.csv"` and keep only rows with `Status -eq "Completed"`.
2. Add calculated property `Total` equal to `$_.Qty * $_.Price` along with `Region`.
3. Group by `Region`, then build `[pscustomobject]@{ Region = $_.Name; Orders = $_.Count; Revenue = ($_.Group | Measure-Object Total -Sum).Sum }`.
4. Sort descending by `Revenue` into `$report`.
5. Save compact JSON (`ConvertTo-Json -InputObject $report -Compress`) to `"sales_summary.json"` and output `"TopRegion=$($report[0].Region) Revenue=$($report[0].Revenue)"`.
=== hint
Only 4 rows have `Status -eq "Completed"` (OrderId 2 is `Cancelled`).
=== starter
# Aggregate completed sales by Region, save sales_summary.json, and print top region
=== solution
$report = Import-Csv -Path "sales.csv" |
  Where-Object { $_.Status -eq "Completed" } |
  Select-Object -Property Region, @{Name="Total"; Expression={$_.Qty * $_.Price}} |
  Group-Object -Property Region |
  ForEach-Object {
    [pscustomobject]@{
      Region  = $_.Name
      Orders  = $_.Count
      Revenue = ($_.Group | Measure-Object -Property Total -Sum).Sum
    }
  } |
  Sort-Object -Property Revenue -Descending

ConvertTo-Json -InputObject $report -Compress | Set-Content -Path "sales_summary.json"
Write-Output "TopRegion=$($report[0].Region) Revenue=$($report[0].Revenue)"
=== tests
output | Prints TopRegion=AMER Revenue=360 | TopRegion=AMER Revenue=360
expr | Writes sales_summary.json with 3 regions sorted by Revenue | $exists("sales_summary.json") && (() => { const d = JSON.parse($file("sales_summary.json")); return d.length === 3 && d[0].Region === "AMER" && d[0].Revenue === 360 && d[1].Region === "APAC" && d[1].Revenue === 340 && d[2].Region === "EMEA" && d[2].Revenue === 240; })()
code | Uses Import-Csv, Group-Object, Measure-Object, and ConvertTo-Json | /\bImport-Csv\b[\s\S]*\bGroup-Object\b[\s\S]*\bMeasure-Object\b[\s\S]*\bConvertTo-Json\b/i
