---
title: Searching Text with grep
kind: theory_practice
xp: 10
---
=== theory
`grep` searches text lines matching a pattern:
- `-i` ignores case (`error` matches `ERROR` and `error`).
- `-n` prefixes each match with its line number.
- `-v` inverts the match (keeps non-matching lines).
- `-c` prints only the count of matching lines.
=== task
Given `server.log`:
1. Print all case-insensitive `"error"` matches with line numbers (`grep -in "error" server.log`).
2. Print the count of lines that do NOT contain `"INFO"` (`grep -vc "INFO" server.log`).
=== hint
Combine flags as `-in` and `-vc` on `server.log`.
=== setup
==> server.log <==
INFO Server started
ERROR Database timeout
WARN High memory
error Retry failed
INFO Health ok
=== starter
#!/usr/bin/env bash
# Print case-insensitive error lines with line numbers, then count non-INFO lines
=== solution
#!/usr/bin/env bash
grep -in "error" server.log
grep -vc "INFO" server.log
=== tests
output | Finds errors with line numbers and counts non-INFO lines | 2:ERROR Database timeout\n4:error Retry failed\n3
code | Uses grep with flags | /\bgrep\b/
