---
title: Conditionals with if, elif, and test
kind: theory_practice
xp: 10
---
=== theory
Branch on file checks, numbers, and exit statuses with `if ... then ... elif ... else ... fi`:
- File tests inside `[ ... ]`: `-f` regular file, `-d` directory, `-s` non-empty file, `-x` executable.
- Numeric comparisons: `-eq`, `-ne`, `-gt`, `-ge`, `-lt`, `-le`.
- Short-circuit `||` runs a fallback only when the left command exits non-zero.
=== task
1. If `[ -s data/ready.flag ]`, print `"FLAG OK"`.
2. Set `COUNT=3`; using `if ... elif ... else`, print `"HIGH"` if `COUNT -gt 5`, `"MEDIUM"` if `COUNT -ge 3`, otherwise `"LOW"`.
3. Test `[ -d missing ] || echo "DIR MISSING"`.
=== hint
Keep spaces inside `[ ... ]`, e.g. `[ "$COUNT" -gt 5 ]`.
=== setup
==> data/ready.flag <==
yes
=== starter
#!/usr/bin/env bash
# Check data/ready.flag, classify COUNT=3, and check missing directory fallback
=== solution
#!/usr/bin/env bash
if [ -s data/ready.flag ]; then
  echo "FLAG OK"
fi

COUNT=3
if [ "$COUNT" -gt 5 ]; then
  echo "HIGH"
elif [ "$COUNT" -ge 3 ]; then
  echo "MEDIUM"
else
  echo "LOW"
fi

[ -d missing ] || echo "DIR MISSING"
=== tests
output | Evaluates file, numeric, and fallback checks | FLAG OK\nMEDIUM\nDIR MISSING
code | Uses if/elif/fi | /\bif\b[\s\S]*\belif\b[\s\S]*\bfi\b/
