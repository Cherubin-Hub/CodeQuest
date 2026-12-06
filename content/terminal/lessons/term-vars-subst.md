---
title: Variables, Quotes, and Command Substitution
kind: theory_practice
xp: 10
---
=== theory
Bash variables hold strings with **no spaces** around `=`:
- `APP="LogOps"` assigns a variable; `"$APP"` expands it while `'$APP'` stays literal.
- `${PORT:-8080}` provides a default if `PORT` is unset or empty.
- `$(command)` captures a command's stdout; `$((a + b))` evaluates integer arithmetic.
=== task
1. Assign `APP="LogOps"` and `PORT="${PORT:-8080}"`.
2. Capture `TODAY=$(date +%Y-%m-%d)`.
3. Compute `WORKERS=$((2 + 3))`.
4. Print `"$APP on :$PORT ($WORKERS workers) @ $TODAY"`.
=== hint
Double-quote the final `echo` string so every `$VAR` expands cleanly.
=== starter
#!/usr/bin/env bash
# Define APP, PORT with default 8080, TODAY via date, WORKERS via arithmetic, and print summary
=== solution
#!/usr/bin/env bash
APP="LogOps"
PORT="${PORT:-8080}"
TODAY=$(date +%Y-%m-%d)
WORKERS=$((2 + 3))
echo "$APP on :$PORT ($WORKERS workers) @ $TODAY"
=== tests
output | Prints formatted status line | LogOps on :8080 (5 workers) @ 2026-12-06
code | Uses parameter default and command substitution | /\$\{PORT:-8080\}[\s\S]*\$\(date/
code | Uses arithmetic expansion | /\$\(\(/
