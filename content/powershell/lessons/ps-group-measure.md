---
title: Grouping and Measuring with Group-Object and Measure-Object
kind: theory_practice
xp: 10
---
=== theory
PowerShell makes aggregation a one-liner:
- `Group-Object -Property Status` groups items by property value and emits objects with `Count`, `Name`, and `Group`.
- `Measure-Object -Property CPU -Sum -Average -Maximum -Minimum` calculates numeric statistics across pipeline items.
=== task
1. Group `Get-Service` by `Status` into `$groups` (`Get-Service | Group-Object Status`).
2. Measure `Get-Process` on `CPU` with `-Sum -Maximum` into `$stats`.
3. Print `"MaxCPU=$($stats.Maximum) SumCPU=$([math]::Round($stats.Sum, 2))"`.
4. Output `$groups | Select-Object Name, Count`.
=== hint
Access `$stats.Maximum` and `$stats.Sum` on the single object returned by `Measure-Object`.
=== starter
# Group services by Status and measure process CPU
=== solution
$groups = Get-Service | Group-Object Status
$stats = Get-Process | Measure-Object -Property CPU -Sum -Maximum

$sumCpu = [math]::Round($stats.Sum, 2)
Write-Output "MaxCPU=$($stats.Maximum) SumCPU=$sumCpu"
$groups | Select-Object Name, Count
=== tests
includes | Prints MaxCPU=24.1 SumCPU=50 | MaxCPU=24.1 SumCPU=50
includes | Shows Running group count 3 | Running
includes | Shows Stopped group count 1 | Stopped
expr | $groups has 2 groups and $stats.Sum is 50 | $var("groups").length === 2 && Math.abs($var("stats").Sum - 50) < 0.001 && $var("stats").Maximum === 24.1
code | Uses Group-Object and Measure-Object | /\bGroup-Object\b[\s\S]*\bMeasure-Object\b/i
