---
title: Working with JSON Pipelines
kind: theory_practice
xp: 10
---
=== theory
PowerShell natively converts between JSON text and objects:
- `Get-Content -Path "config.json" -Raw | ConvertFrom-Json` parses JSON into PowerShell objects.
- `ConvertTo-Json -Compress` serializes objects back into compact JSON.
=== setup
==> config.json <==
{
  "app": "billing-api",
  "port": 8080,
  "features": [
    { "name": "webhooks", "enabled": true },
    { "name": "legacy-xml", "enabled": false },
    { "name": "audit-log", "enabled": true }
  ]
}
=== task
1. Load `"config.json"` using `Get-Content -Path "config.json" -Raw | ConvertFrom-Json` into `$cfg`.
2. Extract the names of enabled features into `$enabled = $cfg.features | Where-Object { $_.enabled } | Select-Object -ExpandProperty name`.
3. Build `$summary = [pscustomobject]@{ app = $cfg.app; port = $cfg.port; activeFeatures = $enabled }`.
4. Convert `$summary` to compact JSON (`ConvertTo-Json -Compress`), save it to `"summary.json"` with `Set-Content`, and output the JSON string.
=== hint
Use `Select-Object -ExpandProperty name` to turn feature objects into plain string names!
=== starter
# Parse config.json, filter enabled features, and write compact JSON to summary.json
=== solution
$cfg = Get-Content -Path "config.json" -Raw | ConvertFrom-Json
$enabled = $cfg.features | Where-Object { $_.enabled } | Select-Object -ExpandProperty name
$summary = [pscustomobject]@{
  app            = $cfg.app
  port           = $cfg.port
  activeFeatures = $enabled
}
$json = $summary | ConvertTo-Json -Compress
$json | Set-Content -Path "summary.json"
Write-Output $json
=== tests
expr | Prints valid JSON with 2 activeFeatures | (() => { const d = JSON.parse($out()); return d.app === "billing-api" && d.port === 8080 && JSON.stringify(d.activeFeatures) === '["webhooks","audit-log"]'; })()
expr | Writes summary.json to workspace | $exists("summary.json") && JSON.parse($file("summary.json")).activeFeatures.length === 2
code | Uses ConvertFrom-Json and ConvertTo-Json | /\bConvertFrom-Json\b[\s\S]*\bConvertTo-Json\b/i
