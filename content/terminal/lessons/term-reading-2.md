---
title: Tracing a Broken Pipeline
kind: theory_practice
xp: 10
---
=== theory
When a pipeline prints wrong columns or empty output, compare each command's flags against the actual input file format:
- Check the delimiter in `cut -d...` against the separator in the CSV/TSV file.
- Verify `grep` patterns match the exact row structure.
=== task
Inspect `metrics.csv` (`service,ms,status`) and fix the delimiter bug in `script.sh` so the pipeline prints `pay,500`.
=== hint
`metrics.csv` is comma-separated (`,`), not colon-separated (`:`). Update `-d:` to `-d,`.
=== setup
==> metrics.csv <==
service,ms,status
auth,120,200
pay,450,500
search,80,200
=== starter
#!/usr/bin/env bash
# Goal: print the failing service and status (pay,500)
grep ",500$" metrics.csv | cut -d: -f1,3
=== solution
#!/usr/bin/env bash
grep ",500$" metrics.csv | cut -d, -f1,3
=== tests
output | Outputs pay,500 | pay,500
code | Uses comma delimiter | /\bcut\s+-d,/
