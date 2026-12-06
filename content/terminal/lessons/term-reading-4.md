---
title: Extending a Log Filter Script
kind: theory_practice
xp: 15
---
=== theory
When extending an existing script (`lib/summary.sh`), preserve its existing inputs (`$1`) and output lines, and add new summary metrics cleanly with command substitution `$(...)`.
=== task
Read `cli.sh`, `lib/summary.sh`, and `events.log`.
Update `lib/summary.sh` so after printing matching `$LEVEL` lines from `events.log`, it captures `COUNT=$(grep -c "$LEVEL" events.log)` and prints `"Count: $COUNT"`.
=== hint
Keep `grep "$LEVEL" events.log`, then add `COUNT=$(grep -c "$LEVEL" events.log)` and `echo "Count: $COUNT"`.
=== setup
==> events.log <==
2026-12-06 INFO boot
2026-12-06 WARN disk 85%
2026-12-06 ERROR db timeout
2026-12-06 ERROR cache miss
=== starter
==> cli.sh <==
#!/usr/bin/env bash
bash lib/summary.sh "ERROR"

==> lib/summary.sh <==
#!/usr/bin/env bash
LEVEL="${1:-INFO}"
grep "$LEVEL" events.log
# Capture COUNT with grep -c and print "Count: $COUNT"
=== solution
==> cli.sh <==
#!/usr/bin/env bash
bash lib/summary.sh "ERROR"

==> lib/summary.sh <==
#!/usr/bin/env bash
LEVEL="${1:-INFO}"
grep "$LEVEL" events.log
COUNT=$(grep -c "$LEVEL" events.log)
echo "Count: $COUNT"
=== tests
output | Prints matching ERROR lines and Count: 2 | 2026-12-06 ERROR db timeout\n2026-12-06 ERROR cache miss\nCount: 2
code | Uses grep -c | /\bgrep\s+-c\b/
