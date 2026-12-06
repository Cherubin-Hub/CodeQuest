---
title: Moving, Removing and Inspecting Commits
kind: theory_practice
xp: 10
---
=== theory
Git provides built-in commands to rename or delete tracked files cleanly in both the working directory and staging area:
- `git mv <old> <new>` moves/renames a tracked file and stages the change.
- `git rm <file>` deletes a file from the working tree and stages its removal.
- `git show <rev>` prints full metadata for a commit (defaulting to `HEAD`).
=== task
Given tracked `utils.js` and `scratch.txt`:
1. Move `utils.js` to `src/helpers.js` with `git mv`.
2. Delete `scratch.txt` with `git rm`.
3. Commit with message `"Reorganize files"` and inspect the new commit using `git show HEAD`.
=== hint
Run `mkdir -p src` (or `git mv utils.js src/helpers.js`), `git rm scratch.txt`, `git commit -m "Reorganize files"`, and `git show HEAD`.
=== setup
git init -b main
echo "old utils" > utils.js
echo "temp notes" > scratch.txt
git add .
git commit -m "Add initial files"
=== starter
# Rename utils.js -> src/helpers.js, remove scratch.txt, commit, and run git show HEAD
=== solution
mkdir -p src
git mv utils.js src/helpers.js
git rm scratch.txt
git commit -m "Reorganize files"
git show HEAD
=== tests
expr | Renames utils.js to src/helpers.js in HEAD | $git.fileAt("HEAD", "src/helpers.js") === "old utils\n" && $git.fileAt("HEAD", "utils.js") === null
expr | Deletes scratch.txt from HEAD and working directory | $git.fileAt("HEAD", "scratch.txt") === null && !$exists("scratch.txt")
includes | Prints commit details via git show HEAD | Reorganize files
code | Uses git mv, git rm, and git show | /\bgit\s+mv\b[\s\S]*\bgit\s+rm\b[\s\S]*\bgit\s+show\b/
