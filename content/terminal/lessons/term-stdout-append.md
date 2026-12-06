---
title: Redirecting Output and Appending
kind: theory_practice
xp: 10
---
=== theory
Every command writes standard output to file descriptor `1` (`stdout`). Redirection sends `stdout` to a file instead of the screen:
- `cmd > file` creates or overwrites `file`.
- `cmd >> file` appends to `file` without erasing existing lines.
- `cat <<EOF > file` writes a multi-line heredoc into `file`.
=== task
1. Write `"header: v1"` into `report.txt` using `>`.
2. Append `"status: ok"` into `report.txt` using `>>`.
3. Print the contents of `report.txt` using `cat`.
=== hint
Use `echo "header: v1" > report.txt`, `echo "status: ok" >> report.txt`, and `cat report.txt`.
=== starter
#!/usr/bin/env bash
# Write header: v1, append status: ok to report.txt, and print it
=== solution
#!/usr/bin/env bash
echo "header: v1" > report.txt
echo "status: ok" >> report.txt
cat report.txt
=== tests
output | Prints report.txt contents | header: v1\nstatus: ok
expr | report.txt contains both lines | $file("report.txt") === "header: v1\nstatus: ok\n"
code | Uses both > and >> | />[^>][\s\S]*>>/
