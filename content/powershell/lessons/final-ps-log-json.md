---
title: Challenge: Incident Log to JSON Report
kind: mastery
xp: 25
gems: 5
---
=== theory
Convert unstructured log matches from `Select-String` into typed `[pscustomobject]` incident records and export them to JSON.
=== setup
==> logs/incidents.log <==
INFO Boot complete
WARN Disk usage 82%
ERROR Payment gateway timeout
INFO Health check OK
WARN High memory pressure
ERROR Token signature invalid
=== task
1. Search `"logs/incidents.log"` with `Select-String -Pattern "ERROR|WARN"`.
2. For each match, determine `$sev`: `"ERROR"` if `$_.Line -match "^ERROR"` else `"WARN"`.
3. Emit `[pscustomobject]@{ Line = $_.LineNumber; Severity = $sev; Message = $_.Line }` into `$incidents`.
4. Count `$errCount` (`Severity -eq "ERROR"`) and `$warnCount` (`Severity -eq "WARN"`).
5. Save compact JSON (`ConvertTo-Json -InputObject $incidents -Compress`) to `"incidents.json"` and output `"Errors=$errCount Warnings=$warnCount"`.
=== hint
Inside `ForEach-Object`, check `if ($_.Line -match "^ERROR") { $sev = "ERROR" }` before building `[pscustomobject]`.
=== starter
# Extract ERROR and WARN lines from logs/incidents.log into incidents.json
=== solution
$incidents = Select-String -Pattern "ERROR|WARN" -Path "logs/incidents.log" |
  ForEach-Object {
    $sev = "WARN"
    if ($_.Line -match "^ERROR") {
      $sev = "ERROR"
    }
    [pscustomobject]@{
      Line     = $_.LineNumber
      Severity = $sev
      Message  = $_.Line
    }
  }

$errCount = ($incidents | Where-Object { $_.Severity -eq "ERROR" }).Count
$warnCount = ($incidents | Where-Object { $_.Severity -eq "WARN" }).Count

ConvertTo-Json -InputObject $incidents -Compress | Set-Content -Path "incidents.json"
Write-Output "Errors=$errCount Warnings=$warnCount"
=== tests
output | Prints Errors=2 Warnings=2 | Errors=2 Warnings=2
expr | Saves incidents.json with 4 incident objects | $exists("incidents.json") && (() => { const d = JSON.parse($file("incidents.json")); return d.length === 4 && d[0].Line === 2 && d[0].Severity === "WARN" && d[1].Severity === "ERROR"; })()
code | Uses Select-String and ConvertTo-Json | /\bSelect-String\b[\s\S]*\bConvertTo-Json\b/i
