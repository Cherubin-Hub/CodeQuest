---
title: Read & Trace: Service Monitor Script
kind: theory_practice
xp: 10
---
=== theory
When reading an existing PowerShell automation script, trace the object shape at each pipeline stage:
1. `Get-Content -Raw | ConvertFrom-Json` produces structured objects.
2. `Where-Object` narrows the stream.
3. `Select-Object -ExpandProperty` extracts scalar values before `ConvertTo-Json`.
=== setup
==> services.json <==
[
  { "name": "auth", "enabled": true, "status": "running" },
  { "name": "mailer", "enabled": true, "status": "stopped" },
  { "name": "legacy", "enabled": false, "status": "stopped" },
  { "name": "billing", "enabled": true, "status": "stopped" }
]
=== task
Read `script.ps1` and `services.json`. The script already loads `services.json` and filters enabled stopped services into `$down`.
Complete the final two lines so that `$downNames` extracts each service's `name` (`Select-Object -ExpandProperty name`), converts it with `ConvertTo-Json -InputObject $downNames -Compress`, and outputs the JSON string.
=== hint
Notice `legacy` has `"enabled": false`, so `$down` only contains `mailer` and `billing`.
=== starter
$services = Get-Content -Path "services.json" -Raw | ConvertFrom-Json
$down = $services | Where-Object { ($_.enabled -eq $true) -and ($_.status -eq "stopped") }

# Extract names into $downNames and output compact JSON
$downNames = @()
=== solution
$services = Get-Content -Path "services.json" -Raw | ConvertFrom-Json
$down = $services | Where-Object { ($_.enabled -eq $true) -and ($_.status -eq "stopped") }

$downNames = $down | Select-Object -ExpandProperty name
$json = ConvertTo-Json -InputObject $downNames -Compress
Write-Output $json
=== tests
expr | Prints JSON array ["mailer","billing"] | (() => { const d = JSON.parse($out()); return JSON.stringify(d) === '["mailer","billing"]'; })()
expr | Filters out disabled legacy service | $var("downNames").length === 2
code | Uses Select-Object -ExpandProperty name | /-ExpandProperty\s+name/i
