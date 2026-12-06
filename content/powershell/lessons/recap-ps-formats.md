---
title: Recap: CSV-to-JSON Revenue Bridge
kind: mastery
xp: 25
gems: 5
---
=== theory
PowerShell shines as a data bridge: read structured CSV rows with `Import-Csv`, aggregate them with `Group-Object` and `Measure-Object`, and emit JSON with `ConvertTo-Json`.
=== setup
==> orders.csv <==
OrderId,Region,Amount
101,us-east,120
102,eu-west,80
103,us-east,230
104,eu-west,70
=== task
1. Import `"orders.csv"` with `Import-Csv`.
2. Group rows by `Region` using `Group-Object -Property Region`.
3. Transform each group with `ForEach-Object` into `[pscustomobject]@{ Region = $_.Name; Orders = $_.Count; Revenue = ($_.Group | Measure-Object Amount -Sum).Sum }`.
4. Sort by `Region` ascending into `$summary`.
5. Convert `$summary` to compact JSON (`ConvertTo-Json -InputObject $summary -Compress`), save to `"revenue.json"`, and output the JSON string.
=== hint
Access `$_.Group` on each `Group-Object` output item and pipe it to `Measure-Object -Property Amount -Sum`.
=== starter
# Group orders.csv by Region, aggregate Orders and Revenue, and write revenue.json
=== solution
$summary = Import-Csv -Path "orders.csv" |
  Group-Object -Property Region |
  ForEach-Object {
    [pscustomobject]@{
      Region  = $_.Name
      Orders  = $_.Count
      Revenue = ($_.Group | Measure-Object -Property Amount -Sum).Sum
    }
  } |
  Sort-Object -Property Region

$json = ConvertTo-Json -InputObject $summary -Compress
$json | Set-Content -Path "revenue.json"
Write-Output $json
=== tests
expr | Prints JSON array with eu-west (150) and us-east (350) | (() => { const d = JSON.parse($out()); return d.length === 2 && d[0].Region === "eu-west" && d[0].Revenue === 150 && d[1].Region === "us-east" && d[1].Revenue === 350; })()
expr | Saves revenue.json in workspace | $exists("revenue.json") && JSON.parse($file("revenue.json"))[1].Orders === 2
code | Uses Import-Csv, Group-Object, Measure-Object, and ConvertTo-Json | /\bImport-Csv\b[\s\S]*\bGroup-Object\b[\s\S]*\bMeasure-Object\b[\s\S]*\bConvertTo-Json\b/i
