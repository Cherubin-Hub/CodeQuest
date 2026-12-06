---
title: Environment Variables and Locations
kind: theory_practice
xp: 10
---
=== theory
PowerShell exposes environment variables through the `$env:` namespace (`$env:USERNAME`, `$env:OS`, `$env:PWSH_VERSION`) and lets you assign new ones for the current session:
```powershell
$env:APP_ENV = "production"
```
Built-in automatic variables `$PWD` and `$HOME` (and `Get-Location`) tell you where your script is running.
=== task
1. Set `$env:APP_ENV = "production"`.
2. Read `$user = $env:USERNAME` and `$ver = $env:PWSH_VERSION`.
3. Capture the current path from `(Get-Location).Path` into `$loc`.
4. Output `"$user@$($env:APP_ENV) pwsh=$ver cwd=$loc"`.
=== hint
Use `$env:APP_ENV = "production"` and `(Get-Location).Path` (note the parentheses around `Get-Location`).
=== starter
# Set APP_ENV and print environment + current location summary
=== solution
$env:APP_ENV = "production"
$user = $env:USERNAME
$ver = $env:PWSH_VERSION
$loc = (Get-Location).Path

Write-Output "$user@$($env:APP_ENV) pwsh=$ver cwd=$loc"
=== tests
output | Prints user, APP_ENV, pwsh version, and cwd | dev@production pwsh=7.4 cwd=C:\workspace
expr | Sets APP_ENV in environment | $env("APP_ENV") === "production"
code | Uses $env: and Get-Location | /\$env:APP_ENV[\s\S]*\bGet-Location\b/i
