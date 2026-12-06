---
title: Extracting Columns with cut and tr
kind: theory_practice
xp: 10
---
=== theory
Extract delimited fields and normalize characters in pipelines:
- `cut -d, -f2,3 file.csv` splits on `,` and keeps fields `2` and `3` (`-f1-3` selects a range).
- `tr 'a-z' 'A-Z'` translates lowercase letters to uppercase (`tr -d ' '` deletes spaces).
=== task
Given `users.csv`:
1. Filter out the header line (`grep -v "^id," users.csv`).
2. Extract fields `2` and `3` (`name` and `role`) using `cut -d, -f2,3`.
3. Convert all letters to uppercase with `tr 'a-z' 'A-Z'`.
=== hint
Chain `grep -v "^id," users.csv | cut -d, -f2,3 | tr 'a-z' 'A-Z'`.
=== setup
==> users.csv <==
id,name,role
1,ada,admin
2,linus,dev
3,grace,ops
=== starter
#!/usr/bin/env bash
# Skip CSV header, extract columns 2 and 3, and convert to uppercase
=== solution
#!/usr/bin/env bash
grep -v "^id," users.csv | cut -d, -f2,3 | tr 'a-z' 'A-Z'
=== tests
output | Prints uppercase name,role rows | ADA,ADMIN\nLINUS,DEV\nGRACE,OPS
code | Uses cut and tr | /\bcut\b[\s\S]*\btr\b/
