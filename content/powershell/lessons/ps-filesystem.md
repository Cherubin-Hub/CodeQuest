---
title: Navigating Files and Directories
kind: theory_practice
xp: 10
---
=== theory
PowerShell uses consistent cmdlets for filesystem navigation and path operations:
- `Get-ChildItem -Path "src" -Filter "*.ps1"` lists files matching a wildcard filter (add `-Recurse`, `-File`, or `-Directory` as needed).
- `New-Item -Path "out" -ItemType Directory` creates folders (or `-ItemType File`).
- `Test-Path "out"` returns `$true` or `$false`.
- `Join-Path "out" "app.log"` joins path segments safely.
=== setup
==> src/app.ps1 <==
Write-Output "app"
==> src/lib.ps1 <==
Write-Output "lib"
==> docs/readme.md <==
# Docs
=== task
1. List `.ps1` files inside `"src"` using `Get-ChildItem -Path "src" -Filter "*.ps1"`, saving into `$scripts`.
2. Create a directory `"out"` using `New-Item -Path "out" -ItemType Directory`.
3. Check `$exists = Test-Path "out"` and build `$logPath = Join-Path "out" "app.log"`.
4. Output `"Scripts=$($scripts.Count) OutExists=$exists Log=$logPath"`.
=== hint
Quote `"src"`, `"*.ps1"`, and `"out"` when passing paths or wildcard patterns to cmdlets.
=== starter
# List .ps1 files in src, create out directory, and print path summary
=== solution
$scripts = Get-ChildItem -Path "src" -Filter "*.ps1"
$dir = New-Item -Path "out" -ItemType Directory
$exists = Test-Path "out"
$logPath = Join-Path "out" "app.log"

Write-Output "Scripts=$($scripts.Count) OutExists=$exists Log=$logPath"
=== tests
output | Prints script count, out folder check, and joined path | Scripts=2 OutExists=True Log=out\app.log
expr | Creates directory out in workspace | $isDir("out") && $var("scripts").length === 2
code | Uses Get-ChildItem, New-Item, Test-Path, and Join-Path | /\bGet-ChildItem\b[\s\S]*\bNew-Item\b[\s\S]*\bTest-Path\b[\s\S]*\bJoin-Path\b/i
