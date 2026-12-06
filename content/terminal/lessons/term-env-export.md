---
title: Environment Variables and Subshells
kind: theory_practice
xp: 10
---
=== theory
Shell variables stay local to the current shell unless exported:
- `export VAR="value"` passes `VAR` into child scripts (`bash child.sh`).
- `printenv VAR` prints a single environment variable; `unset VAR` removes it.
- `( ... )` runs commands in an isolated **subshell** so variable or directory changes never leak back to the parent shell.
=== task
Given `child.sh` (which prints `child=$APP_MODE`):
1. `export APP_MODE="staging"` and run `bash child.sh`.
2. Run a subshell `( APP_MODE="temp"; echo "sub=$APP_MODE" )`.
3. Print the parent shell's value with `printenv APP_MODE`, then `unset APP_MODE`.
4. Verify it is unset by running `printenv APP_MODE || echo "UNSET"`.
=== hint
Use `export APP_MODE="staging"`, `bash child.sh`, `( APP_MODE="temp"; echo "sub=$APP_MODE" )`, `printenv APP_MODE`, `unset APP_MODE`, and `printenv APP_MODE || echo "UNSET"`.
=== setup
==> child.sh <==
echo "child=$APP_MODE"
=== starter
#!/usr/bin/env bash
# Export APP_MODE, invoke child.sh, test a subshell override, printenv, unset, and verify UNSET
=== solution
#!/usr/bin/env bash
export APP_MODE="staging"
bash child.sh
( APP_MODE="temp"; echo "sub=$APP_MODE" )
printenv APP_MODE
unset APP_MODE
printenv APP_MODE || echo "UNSET"
=== tests
output | Exports to child, isolates subshell, reads parent env, and confirms unset | child=staging\nsub=temp\nstaging\nUNSET
exitcode | Exits 0 | 0
code | Uses export, subshell, and unset | /\bexport\b[\s\S]*\([\s\S]*\bunset\b/
