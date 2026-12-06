---
title: Functions, local, and Exit Codes
kind: theory_practice
xp: 10
---
=== theory
Group reusable logic into shell functions:
```bash
greet() {
  local name="$1"
  echo "Hi $name"
  return 0
}
```
- Positional arguments inside a function are `$1`, `$2`, ... (`$#` is the argument count).
- `local` scopes a variable to the function.
- `return 0` signals success; non-zero (`return 1`) signals failure for `&&` / `||` or `if`.
=== task
1. Define `require_file()` taking `$1` into `local path="$1"`.
2. If `[ -f "$path" ]`, print `"FOUND: $path"` and `return 0`.
3. Otherwise print `"MISSING: $path"` and `return 1`.
4. Call `require_file config.yml`, then `require_file nope.yml || echo "handled"`.
=== hint
Remember `require_file nope.yml || echo "handled"` ensures the script exits `0` after handling the missing file.
=== setup
==> config.yml <==
port: 3000
=== starter
#!/usr/bin/env bash
# Define require_file() with local and return, then test config.yml and nope.yml
=== solution
#!/usr/bin/env bash
require_file() {
  local path="$1"
  if [ -f "$path" ]; then
    echo "FOUND: $path"
    return 0
  else
    echo "MISSING: $path"
    return 1
  fi
}

require_file config.yml
require_file nope.yml || echo "handled"
=== tests
output | Prints FOUND, MISSING, and handled | FOUND: config.yml\nMISSING: nope.yml\nhandled
code | Defines function with local and return | /\blocal\b[\s\S]*\breturn\b/
exitcode | Exits 0 | 0
