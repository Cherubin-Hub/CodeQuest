---
title: Stderr Redirection and /dev/null
kind: theory_practice
xp: 10
---
=== theory
Commands separate normal output (`stdout`, fd `1`) from errors (`stderr`, fd `2`):
- `cmd > out.log 2> err.log` splits stdout and stderr into separate files.
- `cmd &> combined.log` captures both stdout and stderr in one file.
- `cmd 2> /dev/null` discards error output cleanly.
=== task
Given `probe.sh` (which writes one line to stdout and triggers an `ls` error on stderr):
1. Run `bash probe.sh > out.log 2> err.log`.
2. Run `bash probe.sh &> combined.log`.
3. Print `cat out.log` and `wc -l combined.log`.
=== hint
Remember `> out.log 2> err.log` separates streams while `&> combined.log` captures both.
=== setup
==> probe.sh <==
echo "OUT: healthy"
ls nonexistent_path
=== starter
#!/usr/bin/env bash
# Capture stdout/stderr separately, then together, and inspect results
=== solution
#!/usr/bin/env bash
bash probe.sh > out.log 2> err.log
bash probe.sh &> combined.log
cat out.log
wc -l combined.log
=== tests
expr | out.log contains stdout only | $file("out.log") === "OUT: healthy\n"
expr | err.log contains stderr error | $file("err.log").includes("nonexistent_path")
expr | combined.log captures both stdout and stderr | $file("combined.log").includes("OUT: healthy") && $file("combined.log").includes("nonexistent_path")
output | Prints out.log and line count of combined.log | OUT: healthy\n2 combined.log
