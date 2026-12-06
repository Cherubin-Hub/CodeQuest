---
title: Challenge: Multi-Service Log Triage
kind: mastery
xp: 25
gems: 5
---
=== theory
Unite `find`, `xargs`, `grep`, `sort`, `uniq -c`, and `tar` to triage errors across multiple service logs while ignoring `.tmp` files.
=== task
Given `logs/` (`api.log`, `web.log`, `debug.tmp`):
1. Find all `*.log` files under `logs`, sort their paths, run `xargs -I {} grep '\[ERROR\]' {}` to extract error lines, rank unique errors descending (`sort | uniq -c | sort -rn`), and write the result to `triage.txt`.
2. Archive only the `*.log` files into `logs.tar` (`find logs -type f -name "*.log" | sort | xargs tar -cf logs.tar`).
3. Print `triage.txt` with `cat`.
=== hint
Single-quote `'\[ERROR\]'` in `grep` so `[` and `]` match literally instead of as a character class.
=== setup
==> logs/api.log <==
[INFO] start
[ERROR] timeout /pay
[ERROR] timeout /pay
==> logs/web.log <==
[WARN] slow /home
[ERROR] 502 /api
==> logs/debug.tmp <==
[ERROR] ignore tmp
=== starter
#!/usr/bin/env bash
# Triage [ERROR] lines across *.log files into triage.txt, archive *.log into logs.tar, and print triage.txt
=== solution
#!/usr/bin/env bash
find logs -type f -name "*.log" | sort | xargs -I {} grep '\[ERROR\]' {} | sort | uniq -c | sort -rn > triage.txt
find logs -type f -name "*.log" | sort | xargs tar -cf logs.tar
cat triage.txt
=== tests
expr | triage.txt ranks [ERROR] timeout /pay first | ($file("triage.txt") || "").trim().split("\n").map(l => l.trim()).join("\n") === "2 [ERROR] timeout /pay\n1 [ERROR] 502 /api"
expr | logs.tar archives only .log files | ($file("logs.tar") || "").includes("logs/api.log") && !($file("logs.tar") || "").includes("debug.tmp")
expr | Outputs ranked errors | $logs().map(l => l.trim()).join("\n") === "2 [ERROR] timeout /pay\n1 [ERROR] 502 /api"
