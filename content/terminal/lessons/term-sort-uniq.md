---
title: Deduplicating and Ranking with sort and uniq
kind: theory_practice
xp: 10
---
=== theory
`uniq` collapses **adjacent** duplicate lines, so pair it with `sort`:
```bash
sort hits.txt | uniq -c | sort -rn
```
- `uniq -c` prefixes each unique line with its occurrence count.
- `sort -n` sorts numerically; `-r` reverses to descending order; `-u` keeps unique lines directly.
=== task
Rank the routes in `hits.txt` by visit count descending:
1. Sort `hits.txt`.
2. Count duplicates with `uniq -c`.
3. Sort numerically in reverse (`sort -rn`).
=== hint
Pipe `sort hits.txt | uniq -c | sort -rn`.
=== setup
==> hits.txt <==
/api
/home
/api
/login
/api
/home
=== starter
#!/usr/bin/env bash
# Count and rank routes in hits.txt from most frequent to least frequent
=== solution
#!/usr/bin/env bash
sort hits.txt | uniq -c | sort -rn
=== tests
expr | Ranks routes descending by count | $logs().map(l => l.trim()).join("\n") === "3 /api\n2 /home\n1 /login"
includes | Top route is /api with count 3 | 3 /api
code | Uses sort and uniq -c | /\bsort\b[\s\S]*\buniq\s+-c\b/
