---
title: Final Project: OpsReporter Suite
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **PowerShell Fundamentals** into the **OpsReporter Suite**—an automated operations pipeline that reads configuration, evaluates server telemetry, remediates critical services, scans logs, and exports both CSV and JSON reports:
- `config.json` → environment name, latency threshold, and critical service list
- `inventory/servers.csv` → server CPU and latency metrics
- `logs/system.log` → system event stream
- Outputs: `reports/servers_status.csv` and `reports/ops_report.json`
=== setup
==> config.json <==
{
  "env": "prod-eu",
  "latencyThresholdMs": 150,
  "criticalServices": ["nginx", "postgresql", "redis"]
}
==> inventory/servers.csv <==
Host,Region,CpuPct,MemPct,LatencyMs
web-01,eu-west,45,60,90
web-02,eu-west,86,74,110
api-01,eu-central,62,55,195
db-01,eu-central,91,88,210
worker-01,eu-west,34,40,75
==> logs/system.log <==
2026-12-06 INFO  Scheduler started
2026-12-06 WARN  Cache hit ratio below 85%
2026-12-06 ERROR Upstream api-01 latency spike
2026-12-06 INFO  Backup completed
2026-12-06 ERROR Database connection pool exhausted
=== task
Complete `script.ps1` to build the OpsReporter Suite:
1. Load `"config.json"` with `Get-Content -Path "config.json" -Raw | ConvertFrom-Json` into `$config`, and set `$env:OPS_ENV = $config.env`.
2. Implement pipeline function `Get-ServerStatus` accepting `[Parameter(ValueFromPipeline=$true)]$Server` and `$Threshold = 150` (`begin`, `process`, `end`):
   - Set `$status = "HEALTHY"`, or `"ALERT"` if `($_.CpuPct -ge 80) -or ($_.LatencyMs -gt $Threshold)`.
   - Emit `[pscustomobject]@{ Host = $_.Host; Region = $_.Region; CpuPct = $_.CpuPct; LatencyMs = $_.LatencyMs; Status = $status }`.
3. Import `"inventory/servers.csv"`, pipe into `Get-ServerStatus -Threshold $config.latencyThresholdMs`, sort descending by `CpuPct` into `$serverReport`, and export to `"reports/servers_status.csv"` (`Export-Csv -NoTypeInformation`).
4. Ensure every service in `$config.criticalServices` is running: iterate over `$config.criticalServices`, query `Get-Service -Name $svc`, and if its `Status -eq "Stopped"`, run `Start-Service -Name $svc`.
5. Scan `"logs/system.log"` with `Select-String -Pattern "ERROR"` to compute `$errorCount`.
6. Build `$opsReport = [pscustomobject]@{ Env = $env:OPS_ENV; Date = (Get-Date -Format "yyyy-MM-dd"); AlertCount = $alertCount; HealthyServers = $healthyCount; ErrorCount = $errorCount; ServicesRunning = $runningCritical }`, save JSON via `ConvertTo-Json` to `"reports/ops_report.json"`, and output `"[$($env:OPS_ENV)] Alerts=$alertCount Errors=$errorCount Services=$runningCritical"`.
=== hint
Use `($serverReport | Where-Object { $_.Status -eq "ALERT" }).Count` for `$alertCount` and `($serverReport | Where-Object { $_.Status -eq "HEALTHY" }).Count` for `$healthyCount`.
=== starter
# 1. Load config.json and set $env:OPS_ENV

# 2. Define pipeline function Get-ServerStatus
function Get-ServerStatus {
  param(
    [Parameter(ValueFromPipeline=$true)]$Server,
    $Threshold = 150
  )
  begin { }
  process {
    # Classify HEALTHY vs ALERT and emit [pscustomobject]
  }
  end { }
}

# 3. Evaluate inventory/servers.csv and export reports/servers_status.csv

# 4. Audit and start any stopped critical services from $config.criticalServices

# 5. Count ERROR lines in logs/system.log

# 6. Build $opsReport, write reports/ops_report.json, and print summary
=== solution
$config = Get-Content -Path "config.json" -Raw | ConvertFrom-Json
$env:OPS_ENV = $config.env

function Get-ServerStatus {
  param(
    [Parameter(ValueFromPipeline=$true)]$Server,
    $Threshold = 150
  )
  begin { }
  process {
    $status = "HEALTHY"
    if (($_.CpuPct -ge 80) -or ($_.LatencyMs -gt $Threshold)) {
      $status = "ALERT"
    }
    [pscustomobject]@{
      Host      = $_.Host
      Region    = $_.Region
      CpuPct    = $_.CpuPct
      LatencyMs = $_.LatencyMs
      Status    = $status
    }
  }
  end { }
}

$serverReport = Import-Csv -Path "inventory/servers.csv" |
  Get-ServerStatus -Threshold $config.latencyThresholdMs |
  Sort-Object -Property CpuPct -Descending

$serverReport | Export-Csv -Path "reports/servers_status.csv" -NoTypeInformation

foreach ($svcName in $config.criticalServices) {
  $svc = Get-Service -Name $svcName
  if ($svc.Status -eq "Stopped") {
    Start-Service -Name $svcName
  }
}

$runningCritical = @($config.criticalServices | Where-Object { (Get-Service -Name $_).Status -eq "Running" }).Count
$errorCount = @(Select-String -Pattern "ERROR" -Path "logs/system.log").Count
$alertCount = @($serverReport | Where-Object { $_.Status -eq "ALERT" }).Count
$healthyCount = @($serverReport | Where-Object { $_.Status -eq "HEALTHY" }).Count

$opsReport = [pscustomobject]@{
  Env             = $env:OPS_ENV
  Date            = (Get-Date -Format "yyyy-MM-dd")
  AlertCount      = $alertCount
  HealthyServers  = $healthyCount
  ErrorCount      = $errorCount
  ServicesRunning = $runningCritical
}

$opsReport | ConvertTo-Json | Set-Content -Path "reports/ops_report.json"
Write-Output "[$($env:OPS_ENV)] Alerts=$alertCount Errors=$errorCount Services=$runningCritical"
=== tests
output | Prints [prod-eu] Alerts=3 Errors=2 Services=3 | [prod-eu] Alerts=3 Errors=2 Services=3
expr | Sets OPS_ENV and writes reports/servers_status.csv sorted by CpuPct | $env("OPS_ENV") === "prod-eu" && $exists("reports/servers_status.csv") && $file("reports/servers_status.csv").includes("db-01,eu-central,91,210,ALERT") && $file("reports/servers_status.csv").includes("web-01,eu-west,45,90,HEALTHY")
expr | Writes reports/ops_report.json with accurate counts | $exists("reports/ops_report.json") && (() => { const r = JSON.parse($file("reports/ops_report.json")); return r.Env === "prod-eu" && r.Date === "2026-12-06" && r.AlertCount === 3 && r.HealthyServers === 2 && r.ErrorCount === 2 && r.ServicesRunning === 3; })()
code | Uses pipeline function Get-ServerStatus and Start-Service | /function\s+Get-ServerStatus[\s\S]*ValueFromPipeline[\s\S]*\bStart-Service\b/i
