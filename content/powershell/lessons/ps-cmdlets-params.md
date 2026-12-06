---
title: Cmdlets and Parameters
kind: theory_practice
xp: 10
---
=== theory
PowerShell commands—called **cmdlets**—follow a consistent `Verb-Noun` naming convention such as `Get-Date`, `Get-Service`, and `Get-Process`.

Pass options with named `-Parameter` flags:
```powershell
Get-Date -Format "yyyy"
Get-Service -Name "docker"
```
=== task
Write a script that:
1. Prints the current date formatted as `"yyyy-MM-dd"` using `Get-Date -Format "yyyy-MM-dd"`.
2. Retrieves the `"nginx"` service using `Get-Service -Name "nginx"`.
=== hint
Call `Get-Date -Format "yyyy-MM-dd"` on line 1 and `Get-Service -Name "nginx"` on line 2.
=== starter
# Print formatted date and query the nginx service
=== solution
Get-Date -Format "yyyy-MM-dd"
Get-Service -Name "nginx"
=== tests
includes | Prints yyyy-MM-dd date | 2026-12-06
includes | Displays nginx service details | NGINX Web Server
code | Calls Get-Date with -Format | /\bGet-Date\b[\s\S]*-Format\b/i
code | Calls Get-Service with -Name | /\bGet-Service\b[\s\S]*-Name\b/i
