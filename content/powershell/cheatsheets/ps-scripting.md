## Flow Control and Functions
- **Conditionals & errors**: `if / elseif / else`, `switch -Wildcard ($val) { ... default { ... } }`, and `try { ... } catch { $_.Exception.Message }`.
- **Loops**: `foreach ($x in $list) { ... }`, `for ($i = 0; $i -lt 5; $i++) { ... }`, `while`, `break`, and `continue`.
- **Functions**: `param([Parameter(Mandatory=$true)]$Name, $Level = "INFO")` and pipeline functions with `ValueFromPipeline=$true` plus `begin / process / end`.
