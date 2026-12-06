---
title: Fix the Function Default and Error Guard
kind: theory_practice
xp: 10
---
=== theory
Reading helper functions carefully means checking two things:
1. Do default parameter values match the specification?
2. Are file reads wrapped in `try { ... } catch { ... }` (or `Test-Path`) so missing files degrade gracefully instead of crashing the script?
=== setup
==> app.json <==
{ "port": 9090 }
=== task
Read `Get-ConfigPort` in `script.ps1` and fix its two bugs:
1. Change the default `$FallbackPort` from `80` to `8080`.
2. Wrap `Get-Content -Path $Path -Raw | ConvertFrom-Json` inside `try { ... } catch { return $FallbackPort }` so a missing file returns `$FallbackPort`.
=== hint
Check what happens when `Get-ConfigPort -Path "missing.json"` runs without `try / catch`: `Get-Content` throws a path-not-found error!
=== starter
function Get-ConfigPort {
  param(
    [Parameter(Mandatory=$true)]$Path,
    $FallbackPort = 80
  )
  $cfg = Get-Content -Path $Path -Raw | ConvertFrom-Json
  return $cfg.port
}

$p1 = Get-ConfigPort -Path "app.json"
$p2 = Get-ConfigPort -Path "missing.json"
Write-Output "$p1,$p2"
=== solution
function Get-ConfigPort {
  param(
    [Parameter(Mandatory=$true)]$Path,
    $FallbackPort = 8080
  )
  try {
    $cfg = Get-Content -Path $Path -Raw | ConvertFrom-Json
    return $cfg.port
  } catch {
    return $FallbackPort
  }
}

$p1 = Get-ConfigPort -Path "app.json"
$p2 = Get-ConfigPort -Path "missing.json"
Write-Output "$p1,$p2"
=== tests
output | Prints 9090,8080 | 9090,8080
code | Uses try/catch and FallbackPort = 8080 | /\$FallbackPort\s*=\s*8080[\s\S]*\btry\b[\s\S]*\bcatch\b/i
