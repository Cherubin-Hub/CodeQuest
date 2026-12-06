---
title: Recap: Stream Router Pipeline
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine `>`, `2>`, `2>&1`, `tee -a`, and pipes to route mixed stdout/stderr streams cleanly without losing diagnostics.
=== task
Given `worker.sh`:
1. Redirect `ls no_such_file 2> err.log` (capture the error into `err.log` without printing it).
2. Write `"=== RUN ==="` to `run.log` with `>`.
3. Run `bash worker.sh 2>&1 | tee -a run.log | grep "^OK:"` so `run.log` keeps both stdout and stderr while only `OK:` lines are printed.
=== hint
Place `2>&1` right after `bash worker.sh` before the pipe `| tee -a run.log | grep "^OK:"`.
=== setup
==> worker.sh <==
echo "OK: job-1"
echo "OK: job-2"
ls missing-dir
=== starter
#!/usr/bin/env bash
# Route ls error to err.log, initialize run.log, and tee worker.sh 2>&1 into grep
=== solution
#!/usr/bin/env bash
ls no_such_file 2> err.log
echo "=== RUN ===" > run.log
bash worker.sh 2>&1 | tee -a run.log | grep "^OK:"
=== tests
output | Prints only OK lines | OK: job-1\nOK: job-2
expr | run.log captured header, OK lines, and missing-dir error | $file("run.log").includes("=== RUN ===") && $file("run.log").includes("OK: job-2") && $file("run.log").includes("missing-dir")
expr | err.log captured no_such_file error | $file("err.log").includes("no_such_file")
exitcode | Exits 0 | 0
