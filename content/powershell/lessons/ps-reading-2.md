---
title: Fix the Operator and Interpolation Bugs
kind: theory_practice
xp: 10
---
=== theory
Two of the most common bugs when reading PowerShell scripts are:
1. Using `>` instead of `-gt` inside `Where-Object` (`>` redirects output to a file instead of comparing numbers!).
2. Writing `"$_.Host"` inside double quotes without `$(...)`—PowerShell only expands `$var` directly, so property access requires `"$($_.Host)"`.
=== setup
==> metrics.csv <==
Host,Cpu
web-01,45
web-02,88
db-01,92
=== task
Inspect `script.ps1` and fix both PowerShell bugs:
1. Replace `$_.Cpu > 70` with `$_.Cpu -gt 70`.
2. Replace `"$_.Host=$_.Cpu"` with `"$($_.Host)=$($_.Cpu)"`.
=== hint
Look inside both `Where-Object { ... }` and `ForEach-Object { ... }`.
=== starter
$alerts = Import-Csv -Path "metrics.csv" |
  Where-Object { $_.Cpu > 70 } |
  ForEach-Object { "$_.Host=$_.Cpu" }

$alerts
=== solution
$alerts = Import-Csv -Path "metrics.csv" |
  Where-Object { $_.Cpu -gt 70 } |
  ForEach-Object { "$($_.Host)=$($_.Cpu)" }

$alerts
=== tests
output | Prints web-02=88 and db-01=92 | web-02=88\ndb-01=92
expr | Produces 2 alert strings | Array.isArray($var("alerts")) && $var("alerts").length === 2
code | Uses -gt comparison operator | /-gt\s+70/i
