---
title: Functions and Parameter Blocks
kind: theory_practice
xp: 10
---
=== theory
PowerShell functions use `Verb-Noun` names and a `param(...)` block for defaults and validation attributes like `[Parameter(Mandatory=$true)]`:
```powershell
function Format-Alert {
  param(
    [Parameter(Mandatory=$true)]$Service,
    $Level = "WARN"
  )
  return "[$Level] $Service"
}
```
Notice PowerShell calls functions like commands—spaces separate arguments, not parentheses: `Format-Alert -Service "redis" -Level "CRIT"`.
=== task
1. Define a function `Format-Alert` with a `param(...)` block:
   - `[Parameter(Mandatory=$true)]$Service`
   - `$Level = "WARN"` (default)
   - Return `"[$Level] $Service"`
2. Call `Format-Alert -Service "redis" -Level "CRIT"` and `Format-Alert "nginx"`, outputting both lines.
=== hint
Call `Format-Alert -Service "redis" -Level "CRIT"` without parentheses or commas between arguments.
=== starter
# Define Format-Alert with param() and call it twice
=== solution
function Format-Alert {
  param(
    [Parameter(Mandatory=$true)]$Service,
    $Level = "WARN"
  )
  return "[$Level] $Service"
}

Format-Alert -Service "redis" -Level "CRIT"
Format-Alert "nginx"
=== tests
output | Prints both formatted alert lines | [CRIT] redis\n[WARN] nginx
code | Uses Mandatory parameter and default value | /param\([\s\S]*Mandatory[\s\S]*\$Level\s*=\s*["']WARN["']/i
