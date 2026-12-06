---
title: Copying, Moving, and Removing
kind: theory_practice
xp: 10
---
=== theory
Manage files and directories cleanly with `cp`, `mv`, and `rm`:
- `cp src dst` copies a file (`cp -r src_dir dst_dir` copies directories recursively).
- `mv src dst` moves or renames a file or directory.
- `rm file` removes a file (`rm -rf dir` removes a directory and its contents).
=== task
Starting from `inbox/`:
1. Copy `inbox/draft.txt` to `inbox/final.txt`.
2. Rename `inbox/notes/todo.txt` to `inbox/notes/tasks.txt`.
3. Remove `inbox/temp.tmp`.
4. List `inbox` with `ls inbox`.
=== hint
Use `cp inbox/draft.txt inbox/final.txt`, `mv inbox/notes/todo.txt inbox/notes/tasks.txt`, and `rm inbox/temp.tmp`.
=== setup
==> inbox/draft.txt <==
hello
==> inbox/temp.tmp <==
scratch
==> inbox/notes/todo.txt <==
ship it
=== starter
#!/usr/bin/env bash
# Copy draft.txt, rename todo.txt, remove temp.tmp, and list inbox
=== solution
#!/usr/bin/env bash
cp inbox/draft.txt inbox/final.txt
mv inbox/notes/todo.txt inbox/notes/tasks.txt
rm inbox/temp.tmp
ls inbox
=== tests
expr | Copies draft.txt to final.txt | $file("inbox/final.txt") === "hello" && $exists("inbox/draft.txt")
expr | Renames todo.txt to tasks.txt | !$exists("inbox/notes/todo.txt") && $file("inbox/notes/tasks.txt") === "ship it"
expr | Removes temp.tmp | !$exists("inbox/temp.tmp")
output | Lists inbox contents | draft.txt\nfinal.txt\nnotes
