---
title: Challenge: Health Check Evaluator
kind: mastery
xp: 25
gems: 5
---
=== theory
Build a reusable pipeline function that evaluates endpoint latency objects and feeds downstream filtering and counting.
=== task
1. Define `Test-EndpointHealth` with:
   - `param([Parameter(ValueFromPipeline=$true)]$Endpoint, $MaxMs = 200)`
   - `begin {}`
   - `process { ... }`: set `$st = "OK"`, or `"SLOW"` if `$_.LatencyMs -gt $MaxMs`, then emit `[pscustomobject]@{ Name = $_.Name; LatencyMs = $_.LatencyMs; Status = $st }`.
   - `end {}`
2. Pipe these 3 endpoints into `Test-EndpointHealth -MaxMs 150` and save in `$results`:
   - `auth` (`95`), `billing` (`240`), `search` (`150`)
3. Compute `$slowCount = @($results | Where-Object { $_.Status -eq "SLOW" }).Count`.
4. Print `"Slow=$slowCount"` and output `$results`.
=== hint
Notice `150` is not `-gt 150`, so `search` should evaluate to `"OK"` and only `billing` should be `"SLOW"`. Wrap `Where-Object` in `@(...).Count` so single-item results still have `.Count`.
=== starter
# Implement Test-EndpointHealth, pipe the 3 endpoints with -MaxMs 150, and summarize Slow count
=== solution
function Test-EndpointHealth {
  param(
    [Parameter(ValueFromPipeline=$true)]$Endpoint,
    $MaxMs = 200
  )
  begin { }
  process {
    $st = "OK"
    if ($_.LatencyMs -gt $MaxMs) {
      $st = "SLOW"
    }
    [pscustomobject]@{
      Name      = $_.Name
      LatencyMs = $_.LatencyMs
      Status    = $st
    }
  }
  end { }
}

$endpoints = @(
  [pscustomobject]@{ Name = "auth"; LatencyMs = 95 }
  [pscustomobject]@{ Name = "billing"; LatencyMs = 240 }
  [pscustomobject]@{ Name = "search"; LatencyMs = 150 }
)

$results = $endpoints | Test-EndpointHealth -MaxMs 150
$slowCount = @($results | Where-Object { $_.Status -eq "SLOW" }).Count

Write-Output "Slow=$slowCount"
$results
=== tests
includes | Prints Slow=1 | Slow=1
includes | Marks billing as SLOW | SLOW
expr | Verifies status of all 3 endpoints | /auth\s+95\s+OK/.test($out()) && /billing\s+240\s+SLOW/.test($out()) && /search\s+150\s+OK/.test($out())
code | Defines Test-EndpointHealth with ValueFromPipeline | /function\s+Test-EndpointHealth[\s\S]*ValueFromPipeline/i
