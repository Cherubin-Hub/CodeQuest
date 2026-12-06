---
title: Loops: for and while read
kind: theory_practice
xp: 10
---
=== theory
Iterate over lists, brace ranges, and file lines:
- `for n in {1..3}; do ...; done` loops over `1`, `2`, `3`.
- `while read -r line; do ...; done < file.txt` reads a file line by line without mangling backslashes.
=== task
Given `services.txt`:
1. Use a `for` loop over `{1..3}` to print `step-1`, `step-2`, `step-3`.
2. Use `while read -r svc; do ...; done < services.txt` to print `svc:<name>` for each service.
=== hint
Inside the `while` loop, run `echo "svc:$svc"`.
=== setup
==> services.txt <==
auth
billing
search
=== starter
#!/usr/bin/env bash
# Print step-1..step-3, then read services.txt line by line
=== solution
#!/usr/bin/env bash
for n in {1..3}; do
  echo "step-$n"
done

while read -r svc; do
  echo "svc:$svc"
done < services.txt
=== tests
output | Prints steps 1..3 and each service | step-1\nstep-2\nstep-3\nsvc:auth\nsvc:billing\nsvc:search
code | Uses for and while read | /\bfor\b[\s\S]*\bwhile\b[\s\S]*\bread\b/
