---
title: Pipelines and tee
kind: theory_practice
xp: 10
---
=== theory
The pipe operator `|` connects the stdout of one command directly into the stdin of the next:
```bash
cat items.txt | sort | head -n 3
```
Use `tee file` in the middle of a pipeline to save a copy to `file` while still passing the stream downstream (`tee -a` appends).
=== task
Given `items.txt`:
1. Sort `items.txt`.
2. Save the sorted stream to `sorted.txt` using `tee`.
3. Pipe the stream onward to `head -n 2` so only the first two sorted lines are printed.
=== hint
Chain `sort items.txt | tee sorted.txt | head -n 2`.
=== setup
==> items.txt <==
zebra
apple
mango
apple
banana
=== starter
#!/usr/bin/env bash
# Sort items.txt, save to sorted.txt via tee, and print top 2 lines
=== solution
#!/usr/bin/env bash
sort items.txt | tee sorted.txt | head -n 2
=== tests
output | Prints top 2 sorted items | apple\napple
expr | sorted.txt has all 5 sorted items | $file("sorted.txt") === "apple\napple\nbanana\nmango\nzebra\n"
code | Uses pipe and tee | /\|\s*tee\b/
