---
title: Extend the Log Triage Pipeline
kind: theory_practice
xp: 10
---
=== theory
Existing scripts often extract raw matches into a variable first, leaving aggregation and export as the next step. Read how each match object is shaped before appending new pipeline stages.
=== setup
==> logs/deploy.log <==
INFO auth deploy-ok
ERROR auth timeout
ERROR db connection-refused
WARN cache cold-start
ERROR auth invalid-token
=== task
Read `script.ps1`. It already extracts `ERROR` lines from `"logs/deploy.log"` into `$errors`.
Extend the script to:
1. Extract the service name from each match (`($_.Line -split " ")[1]`).
2. Group by service name (`Group-Object`) and transform each group into `[pscustomobject]@{ Service = $_.Name; Errors = $_.Count }`.
3. Sort descending by `Errors` into `$summary`, export to `"error_summary.csv"` with `Export-Csv -NoTypeInformation`, and output `$summary`.
=== hint
Pipe `$errors | ForEach-Object { ($_.Line -split " ")[1] } | Group-Object | ...`!
=== starter
$errors = Select-String -Pattern "ERROR" -Path "logs/deploy.log"

# Group errors by service (($_.Line -split " ")[1]), export to error_summary.csv, and output $summary
$summary = @()
$summary
=== solution
$errors = Select-String -Pattern "ERROR" -Path "logs/deploy.log"

$summary = $errors |
  ForEach-Object { ($_.Line -split " ")[1] } |
  Group-Object |
  ForEach-Object {
    [pscustomobject]@{
      Service = $_.Name
      Errors  = $_.Count
    }
  } |
  Sort-Object -Property Errors -Descending

$summary | Export-Csv -Path "error_summary.csv" -NoTypeInformation
$summary
=== tests
includes | Lists auth with 2 errors | auth
expr | Summarizes auth=2 and db=1 | $var("summary").length === 2 && $var("summary")[0].Service === "auth" && $var("summary")[0].Errors === 2
expr | Exports error_summary.csv | $exists("error_summary.csv") && $file("error_summary.csv").includes("auth,2")
code | Uses Group-Object and Export-Csv | /\bGroup-Object\b[\s\S]*\bExport-Csv\b/i
