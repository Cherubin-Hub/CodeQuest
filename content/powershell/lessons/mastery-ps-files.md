---
title: Challenge: Log Archive and Error Extractor
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `Get-ChildItem`, `Select-String`, `ForEach-Object`, and `Set-Content` to scan a log directory and build an error digest file.
=== setup
==> logs/api.log <==
INFO Request /health 200
ERROR Timeout calling auth
WARN Retry 1
==> logs/worker.log <==
INFO Job started
CRITICAL Queue disconnected
ERROR Failed job #44
=== task
1. List all `*.log` files in `"logs"` using `Get-ChildItem -Path "logs" -Filter "*.log"`.
2. For each file, run `Select-String -Pattern "ERROR|CRITICAL" -Path "logs/$($file.Name)"` and collect formatted lines `"$($_.Filename):$($_.LineNumber) $($_.Line)"` into `$report`.
3. Save `$report` to `"reports/errors.txt"` using `Set-Content`.
4. Output `"TotalErrors=$($report.Count)"` and `$report`.
=== hint
Use a `foreach ($file in (Get-ChildItem -Path "logs" -Filter "*.log"))` loop and append matches with `$report += ...`!
=== starter
# Scan logs/*.log for ERROR or CRITICAL lines, write reports/errors.txt, and print count
$report = @()
=== solution
$report = @()
foreach ($file in (Get-ChildItem -Path "logs" -Filter "*.log")) {
  $hits = Select-String -Pattern "ERROR|CRITICAL" -Path "logs/$($file.Name)" |
    ForEach-Object { "$($_.Filename):$($_.LineNumber) $($_.Line)" }
  $report += $hits
}
$report | Set-Content -Path "reports/errors.txt"
Write-Output "TotalErrors=$($report.Count)"
$report
=== tests
output | Prints TotalErrors=3 and all 3 formatted lines | TotalErrors=3\napi.log:2 ERROR Timeout calling auth\nworker.log:2 CRITICAL Queue disconnected\nworker.log:3 ERROR Failed job #44
expr | Writes reports/errors.txt with 3 lines | $exists("reports/errors.txt") && $file("reports/errors.txt").trim().split("\n").length === 3
code | Uses Get-ChildItem, Select-String, and Set-Content | /\bGet-ChildItem\b[\s\S]*\bSelect-String\b[\s\S]*\bSet-Content\b/i
