---
title: Transforming with ForEach-Object
kind: theory_practice
xp: 10
---
=== theory
`ForEach-Object` (alias `foreach` or `%`) runs a scriptblock for every object passing through the pipeline, with `$_` (or `$PSItem`) representing the current item:
```powershell
1..3 | ForEach-Object { "Item #$_" }
```
Unlike `Select-Object`, `ForEach-Object` can emit formatted strings, run calculations, or build custom objects per item.
=== task
Pipe `Get-Service` into `Sort-Object Name`, then pipe into `ForEach-Object` to emit a string formatted as `"$($_.Name): $($_.Status)"` for each service. Store the list in `$lines` and output `$lines`.
=== hint
Write `$lines = Get-Service | Sort-Object Name | ForEach-Object { "$($_.Name): $($_.Status)" }` then `$lines`.
=== starter
# Format each service sorted by Name into "name: status"
$lines = @()
$lines
=== solution
$lines = Get-Service | Sort-Object Name | ForEach-Object { "$($_.Name): $($_.Status)" }
$lines
=== tests
output | Prints all 4 services sorted alphabetically | docker: Running\nnginx: Running\npostgresql: Running\nredis: Stopped
expr | $lines contains 4 formatted strings | Array.isArray($var("lines")) && $var("lines").length === 4 && $var("lines")[3] === "redis: Stopped"
code | Uses ForEach-Object | /\bForEach-Object\b/i
