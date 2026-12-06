---
title: Hello, PowerShell
kind: theory_practice
xp: 10
---
=== theory
PowerShell variables start with `$` and expand automatically inside double-quoted strings (`"..."`), while single-quoted strings (`'...'`) stay literal. Use `Write-Output` to emit text or objects to the output stream:
```powershell
$greeting = "Hello"
Write-Output "$greeting, PowerShell!"
```
=== task
Write a PowerShell script that:
1. Assigns `"PowerShell 7"` to `$shell`.
2. Prints `"PowerShell 7 Ready"` using `$shell` inside double quotes.
3. Prints `"Welcome to CodeQuest"` on a second line.
=== hint
Use `$shell = "PowerShell 7"` followed by `Write-Output "$shell Ready"` and `Write-Output "Welcome to CodeQuest"`.
=== starter
# Define $shell and print both welcome lines
$shell = ""
=== solution
$shell = "PowerShell 7"
Write-Output "$shell Ready"
Write-Output "Welcome to CodeQuest"
=== tests
output | Prints both welcome lines | PowerShell 7 Ready\nWelcome to CodeQuest
expr | Sets $shell variable to PowerShell 7 | $var("shell") === "PowerShell 7"
code | Uses Write-Output or Write-Host | /\b(Write-Output|Write-Host)\b/i
