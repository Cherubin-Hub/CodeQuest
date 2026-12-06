---
title: Inspecting Files with cat, head, tail, and wc
kind: theory_practice
xp: 10
---
=== theory
Inspect text files quickly without opening an editor:
- `cat file` prints the full file (`cat -n` adds line numbers).
- `head -n N file` prints the first `N` lines; `tail -n N file` prints the last `N` lines.
- `wc -w file` counts words (`-l` counts newlines, `-c` counts bytes).
=== task
Given `events.log`:
1. Print the first 2 lines using `head -n 2 events.log`.
2. Print the last 2 lines using `tail -n 2 events.log`.
3. Print the word count using `wc -w events.log`.
=== hint
Run `head -n 2 events.log`, `tail -n 2 events.log`, and `wc -w events.log`.
=== setup
==> events.log <==
E01 boot
E02 init
E03 ready
E04 request
E05 cache-hit
E06 shutdown
=== starter
#!/usr/bin/env bash
# Print first 2 lines, last 2 lines, and word count of events.log
=== solution
#!/usr/bin/env bash
head -n 2 events.log
tail -n 2 events.log
wc -w events.log
=== tests
output | Prints head, tail, and word count | E01 boot\nE02 init\nE05 cache-hit\nE06 shutdown\n12 events.log
code | Uses head and tail | /\bhead\b[\s\S]*\btail\b/
code | Uses wc -w | /\bwc\s+-w\b/
