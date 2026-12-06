---
title: Challenge: Service Audit and Recovery
kind: mastery
xp: 25
gems: 5
---
=== theory
Put `Get-Service`, `Where-Object`, `Start-Service`, `Sort-Object`, `Select-Object`, and `Export-Csv` together to automate service remediation and auditing.
=== task
1. Find all stopped services with `Get-Service | Where-Object { $_.Status -eq "Stopped" }` and start them using `Start-Service`.
2. Capture all services sorted alphabetically by `Name` with properties `Name, Status, DisplayName` into `$audit`.
3. Export `$audit` to `"audit.csv"` using `Export-Csv -Path "audit.csv" -NoTypeInformation`.
4. Count running services into `$runningCount = ($audit | Where-Object { $_.Status -eq "Running" }).Count`.
5. Output `"Running=$runningCount"` and `$audit`.
=== hint
`Get-Service | Where-Object { $_.Status -eq "Stopped" } | Start-Service` starts any stopped service directly from the pipeline!
=== starter
# Start stopped services, export sorted audit.csv, and print Running count
=== solution
Get-Service | Where-Object { $_.Status -eq "Stopped" } | Start-Service

$audit = Get-Service | Sort-Object -Property Name | Select-Object -Property Name, Status, DisplayName
$audit | Export-Csv -Path "audit.csv" -NoTypeInformation
$runningCount = ($audit | Where-Object { $_.Status -eq "Running" }).Count

Write-Output "Running=$runningCount"
$audit
=== tests
includes | Prints Running=4 after recovery | Running=4
includes | Shows redis as Running | redis
nocode | Does not hardcode Start-Service -Name redis | /Start-Service[\s\S]*redis/i
expr | Exports audit.csv with all 4 services Running | $exists("audit.csv") && $file("audit.csv").includes("redis,Running") && $var("runningCount") === 4
code | Uses Start-Service and Export-Csv | /\bStart-Service\b[\s\S]*\bExport-Csv\b/i
