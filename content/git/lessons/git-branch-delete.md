---
title: Renaming and Deleting Branches
kind: theory_practice
xp: 10
---
=== theory
Clean up branches as features evolve or finish:
- `git branch -m <old> <new>` renames a branch (omit `<old>` to rename the current branch).
- `git branch -d <name>` deletes a merged branch (`-D` force-deletes unmerged branches).
- Git refuses to delete whichever branch is currently checked out (`HEAD`).
=== task
This repo has branches `main`, `old-name`, and `temp-branch`:
1. Rename `old-name` to `feature/api` using `git branch -m`.
2. Delete `temp-branch` using `git branch -d`.
3. List the remaining branches with `git branch`.
=== hint
Run `git branch -m old-name feature/api`, then `git branch -d temp-branch`, then `git branch`.
=== setup
git init -b main
echo "init" > README.md
git add README.md
git commit -m "Init"
git branch temp-branch
git branch old-name
=== starter
# Rename old-name to feature/api, delete temp-branch, and list branches
=== solution
git branch -m old-name feature/api
git branch -d temp-branch
git branch
=== tests
expr | Renames old-name to feature/api | $git.branches().includes("feature/api") && !$git.branches().includes("old-name")
expr | Deletes temp-branch | !$git.branches().includes("temp-branch")
includes | Lists feature/api in branch output | feature/api
code | Uses git branch -m and git branch -d | /\bgit\s+branch\s+-m\b[\s\S]*\bgit\s+branch\s+-d\b/
