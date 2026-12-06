---
title: Reading and Writing File Content
kind: theory_practice
xp: 10
---
=== theory
Read text files line-by-line with `Get-Content` (or pass `-Raw` for a single string, `-TotalCount` for the head, `-Tail` for the end):
```powershell
$last = Get-Content -Path "notes.txt" -Tail 2
$last | Set-Content -Path "summary.txt"
Add-Content -Path "summary.txt" -Value "DONE"
```
`Set-Content` overwrites the target file, while `Add-Content` appends new lines.
=== setup
==> notes.txt <==
line 1: boot
line 2: init
line 3: migrate
line 4: ready
line 5: healthy
=== task
1. Read the last 2 lines of `"notes.txt"` using `Get-Content -Path "notes.txt" -Tail 2` into `$tail`.
2. Write `$tail` to `"summary.txt"` using `Set-Content`.
3. Append `"DONE"` to `"summary.txt"` using `Add-Content`.
4. Output the contents of `"summary.txt"` via `Get-Content -Path "summary.txt"`.
=== hint
Pass `-Path "summary.txt"` and `-Value $tail` to `Set-Content` (or pipe `$tail | Set-Content -Path "summary.txt"`).
=== starter
# Read last 2 lines of notes.txt, write summary.txt, append DONE, and output
=== solution
$tail = Get-Content -Path "notes.txt" -Tail 2
$tail | Set-Content -Path "summary.txt"
Add-Content -Path "summary.txt" -Value "DONE"
Get-Content -Path "summary.txt"
=== tests
output | Prints the last 2 lines followed by DONE | line 4: ready\nline 5: healthy\nDONE
expr | Writes summary.txt with 3 lines | $exists("summary.txt") && $file("summary.txt").trim().split("\n").length === 3
code | Uses Get-Content, Set-Content, and Add-Content | /\bGet-Content\b[\s\S]*\bSet-Content\b[\s\S]*\bAdd-Content\b/i
