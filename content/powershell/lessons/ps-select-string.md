---
title: Searching Text with Select-String
kind: theory_practice
xp: 10
---
=== theory
`Select-String` searches files or piped lines using regex patterns (or literal text with `-SimpleMatch`) and emits structured match objects with `.LineNumber`, `.Line`, `.Filename`, and `.Pattern`:
```powershell
Select-String -Pattern "ERROR" -Path "logs/app.log"
```
=== setup
==> logs/app.log <==
2026-12-06 INFO  Server listening on 8080
2026-12-06 WARN  Slow query 410ms
2026-12-06 ERROR Database connection timeout
2026-12-06 INFO  Retrying connection
2026-12-06 ERROR Cache authentication failed
=== task
1. Search `"logs/app.log"` for `"ERROR"` using `Select-String -Pattern "ERROR" -Path "logs/app.log"`.
2. Pipe the matches to `ForEach-Object` to format each match as `"L$($_.LineNumber): $($_.Line)"`.
3. Store the formatted lines in `$matches` and output `$matches`.
=== hint
Wrap `$_.LineNumber` and `$_.Line` inside `$(...)` in the double-quoted string: `"L$($_.LineNumber): $($_.Line)"`.
=== starter
# Search logs/app.log for ERROR and format as "L<num>: <line>"
$matches = @()
$matches
=== solution
$matches = Select-String -Pattern "ERROR" -Path "logs/app.log" |
  ForEach-Object { "L$($_.LineNumber): $($_.Line)" }
$matches
=== tests
output | Prints both ERROR lines with line numbers | L3: 2026-12-06 ERROR Database connection timeout\nL5: 2026-12-06 ERROR Cache authentication failed
expr | Finds exactly 2 ERROR matches | Array.isArray($var("matches")) && $var("matches").length === 2
code | Uses Select-String | /\bSelect-String\b/i
