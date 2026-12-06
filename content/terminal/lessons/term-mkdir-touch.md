---
title: Creating Directories and Files
kind: theory_practice
xp: 10
---
=== theory
Create directory trees and empty files from the command line:
- `mkdir -p a/b/c` creates nested directories and succeeds cleanly even if parent directories do not exist yet.
- `touch file.txt` creates an empty file if it does not exist.
=== task
1. Create the nested directory `workspace/logs/archive` in one command using `mkdir -p`.
2. Create empty files `workspace/app.conf` and `workspace/logs/today.log` using `touch`.
3. Print the contents of `workspace/logs` with `ls workspace/logs`.
=== hint
Use `mkdir -p workspace/logs/archive`, then `touch workspace/app.conf workspace/logs/today.log`, then `ls workspace/logs`.
=== starter
#!/usr/bin/env bash
# Create workspace/logs/archive, two empty files, and list workspace/logs
=== solution
#!/usr/bin/env bash
mkdir -p workspace/logs/archive
touch workspace/app.conf workspace/logs/today.log
ls workspace/logs
=== tests
expr | Creates workspace/logs/archive directory | $isDir("workspace/logs/archive")
expr | Creates app.conf and today.log | $exists("workspace/app.conf") && $exists("workspace/logs/today.log")
output | Lists archive and today.log | archive\ntoday.log
code | Uses mkdir -p | /\bmkdir\s+-p\b/
