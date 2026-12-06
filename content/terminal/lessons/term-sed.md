---
title: Stream Editing with sed
kind: theory_practice
xp: 10
---
=== theory
`sed` transforms text streams line by line:
- `sed 's/old/new/g'` substitutes every match on each line.
- `sed -i 's/old/new/g' file` edits `file` in place.
- `sed '/pattern/d' file` deletes lines matching `pattern`.
- `sed -n '1,2p' file` prints only lines `1` through `2`.
=== task
Given `config.ini`:
1. Edit `config.ini` in place (`sed -i`) to replace `dev` with `prod`.
2. Print `config.ini` with all comment lines starting with `#` removed (`sed '/^#/d' config.ini`).
=== hint
Run `sed -i 's/dev/prod/g' config.ini` followed by `sed '/^#/d' config.ini`.
=== setup
==> config.ini <==
host=localhost
port=8080
# debug=true
mode=dev
=== starter
#!/usr/bin/env bash
# Replace dev with prod in config.ini in place, then print non-comment lines
=== solution
#!/usr/bin/env bash
sed -i 's/dev/prod/g' config.ini
sed '/^#/d' config.ini
=== tests
output | Prints non-comment lines with mode=prod | host=localhost\nport=8080\nmode=prod
expr | Updates config.ini in place | $file("config.ini").includes("mode=prod") && !$file("config.ini").includes("mode=dev")
code | Uses sed -i | /\bsed\s+-i\b/
