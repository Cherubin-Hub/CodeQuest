---
title: Recap: Log Archive and Summary
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine `tar`, `find`, `xargs`, and `awk` to archive logs and summarize server errors in one pass.
=== task
Given `logs/`:
1. Archive the `logs` directory into `logs-backup.tar` with `tar -cf logs-backup.tar logs`.
2. List the archive contents sorted (`tar -tf logs-backup.tar | sort`).
3. Find only `*.log` files under `logs` (ignoring `notes.txt`), sort their paths, pipe into `xargs cat`, and use `awk` to count lines where `$1 >= 500` and print `"Errors:", count` in `END`.
=== hint
In step 3: `find logs -type f -name "*.log" | sort | xargs cat | awk '$1 >= 500 { count++ } END { print "Errors:", count }'`.
=== setup
==> logs/api.log <==
200 /health
500 /pay
500 /pay
==> logs/auth.log <==
200 /login
401 /login
==> logs/notes.txt <==
ignore me
=== starter
#!/usr/bin/env bash
# Archive logs/, list archive contents, and count >= 500 status lines across *.log files
=== solution
#!/usr/bin/env bash
tar -cf logs-backup.tar logs
tar -tf logs-backup.tar | sort
find logs -type f -name "*.log" | sort | xargs cat | awk '$1 >= 500 { count++ } END { print "Errors:", count }'
=== tests
expr | Creates logs-backup.tar | $exists("logs-backup.tar")
output | Lists archive entries and prints Errors: 2 | logs/api.log\nlogs/auth.log\nlogs/notes.txt\nErrors: 2
code | Uses tar, find, xargs, and awk | /\btar\b[\s\S]*\bfind\b[\s\S]*\bxargs\b[\s\S]*\bawk\b/
