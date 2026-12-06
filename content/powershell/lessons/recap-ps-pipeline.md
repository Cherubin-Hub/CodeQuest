---
title: Recap: Process Resource Triage
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `Where-Object`, `Sort-Object`, `Select-Object`, and `Measure-Object` into a complete pipeline triage report.
=== task
1. Starting from `Get-Process`, keep processes with `CPU -ge 5`.
2. Sort them descending by `WorkingSet64`.
3. Select `ProcessName`, `CPU`, and a calculated `MemMB` (`[math]::Round($_.WorkingSet64 / 1000000, 0)`), saving the result into `$topProcs`.
4. Compute `$totalCpu = ($topProcs | Measure-Object CPU -Sum).Sum`.
5. Output `"Count=$($topProcs.Count) TotalCPU=$totalCpu"`, then output `$topProcs`.
=== hint
Notice `($topProcs | Measure-Object CPU -Sum).Sum` runs a sub-pipeline and grabs `.Sum` directly!
=== starter
# Filter CPU >= 5, sort by WorkingSet64 descending, select ProcessName/CPU/MemMB, and summarize
=== solution
$topProcs = Get-Process |
  Where-Object { $_.CPU -ge 5 } |
  Sort-Object -Property WorkingSet64 -Descending |
  Select-Object -Property ProcessName, CPU, @{Name="MemMB"; Expression={[math]::Round($_.WorkingSet64 / 1000000, 0)}}

$totalCpu = ($topProcs | Measure-Object -Property CPU -Sum).Sum
Write-Output "Count=$($topProcs.Count) TotalCPU=$totalCpu"
$topProcs
=== tests
includes | Prints Count=3 TotalCPU=45.4 | Count=3 TotalCPU=45.4
includes | Lists postgres first | postgres
expr | Verifies 3 filtered processes and TotalCPU 45.4 | $var("topProcs").length === 3 && $var("topProcs")[0].ProcessName === "postgres" && Math.abs($var("totalCpu") - 45.4) < 0.001
code | Chains Where-Object, Sort-Object, Select-Object, and Measure-Object | /\bWhere-Object\b[\s\S]*\bSort-Object\b[\s\S]*\bSelect-Object\b[\s\S]*\bMeasure-Object\b/i
