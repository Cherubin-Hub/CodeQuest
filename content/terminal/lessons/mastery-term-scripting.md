---
title: Challenge: Directory Health Checker
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine functions, `local`, `find`, `wc -l`, `while read`, and arithmetic to audit project directories listed in a manifest file.
=== task
Given `targets.txt` (`src`, `docs`, `tests`):
1. Define `check_dir()`:
   - Store `local dir="$1"`.
   - If `[ -d "$dir" ]`, count regular files inside with `local count=$(find "$dir" -type f | wc -l)`, print `"OK $dir ($count)"`, and `return 0`.
   - Otherwise print `"FAIL $dir"` and `return 1`.
2. Initialize `missing=0` and loop over `targets.txt` with `while read -r dir`.
3. Call `check_dir "$dir" || missing=$((missing + 1))`.
4. After the loop, print `"Missing: $missing"`.
=== hint
Read `targets.txt` with `done < targets.txt` so `$missing` updates in the main shell rather than a subshell.
=== setup
==> targets.txt <==
src
docs
tests
==> src/app.sh <==
echo ok
==> docs/readme.md <==
hi
=== starter
#!/usr/bin/env bash
# Define check_dir(), loop over targets.txt, and print Missing count
=== solution
#!/usr/bin/env bash
check_dir() {
  local dir="$1"
  if [ -d "$dir" ]; then
    local count=$(find "$dir" -type f | wc -l)
    echo "OK $dir ($count)"
    return 0
  else
    echo "FAIL $dir"
    return 1
  fi
}

missing=0
while read -r dir; do
  check_dir "$dir" || missing=$((missing + 1))
done < targets.txt
echo "Missing: $missing"
=== tests
output | Reports directory file counts and 1 missing | OK src (1)\nOK docs (1)\nFAIL tests\nMissing: 1
code | Uses check_dir function and while loop | /\bcheck_dir\b[\s\S]*\bwhile\b/
