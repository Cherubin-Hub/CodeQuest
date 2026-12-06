---
title: Batch Actions with xargs and tar
kind: theory_practice
xp: 10
---
=== theory
Connect file discovery to batch commands and archives:
- `xargs` turns lines from stdin into arguments for a command (for example `find ... | xargs wc -w`).
- `tar -cf backup.tar dir` creates an archive of `dir`.
- `tar -tf backup.tar` lists archive entries; `tar -xf backup.tar` extracts them.
=== task
Given `bundle/`:
1. Create `backup.tar` from `bundle` using `tar -cf backup.tar bundle`.
2. List all files inside `backup.tar` sorted alphabetically (`tar -tf backup.tar | sort`).
3. Find all `*.txt` files inside `bundle`, sort their paths, and pipe them to `xargs wc -w`.
=== hint
Use `tar -cf backup.tar bundle`, `tar -tf backup.tar | sort`, and `find bundle -type f -name "*.txt" | sort | xargs wc -w`.
=== setup
==> bundle/a.txt <==
alpha
==> bundle/b.txt <==
beta
==> bundle/skip.log <==
ignore
=== starter
#!/usr/bin/env bash
# Create backup.tar, list its contents sorted, and run wc -w on *.txt files via xargs
=== solution
#!/usr/bin/env bash
tar -cf backup.tar bundle
tar -tf backup.tar | sort
find bundle -type f -name "*.txt" | sort | xargs wc -w
=== tests
expr | Creates backup.tar archive | $exists("backup.tar")
output | Lists archive entries and counts words in .txt files | bundle/a.txt\nbundle/b.txt\nbundle/skip.log\n1 bundle/a.txt\n1 bundle/b.txt
code | Uses tar and xargs | /\btar\b[\s\S]*\bxargs\b/
