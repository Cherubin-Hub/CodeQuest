---
title: Unstaging and Discarding Edits with git restore
kind: theory_practice
xp: 10
---
=== theory
`git restore` safely undoes uncommitted changes without touching commit history:
- `git restore --staged <file>` removes a file from the staging area while **keeping** your edits in the working directory.
- `git restore <file>` discards unstaged working-directory edits by restoring the file from the index.
=== task
In this repository, `notes.txt` is staged (`v2 draft`) and `app.js` has an unwanted unstaged edit (`broken`):
1. Unstage `notes.txt` with `git restore --staged notes.txt` (keep `"v2 draft"` in the working directory).
2. Discard the broken edit in `app.js` with `git restore app.js`.
=== hint
Run `git restore --staged notes.txt` and `git restore app.js`.
=== setup
git init -b main
echo "clean" > app.js
echo "v1" > notes.txt
git add .
git commit -m "Baseline"
echo "broken" > app.js
echo "v2 draft" > notes.txt
git add notes.txt
=== starter
# Unstage notes.txt (keep working tree edits) and restore app.js to clean
=== solution
git restore --staged notes.txt
git restore app.js
=== tests
expr | Unstages notes.txt while keeping v2 draft on disk | $git.staged().length === 0 && $file("notes.txt") === "v2 draft\n"
expr | Restores app.js working tree back to clean | $file("app.js") === "clean\n"
code | Uses git restore --staged and git restore | /\bgit\s+restore\s+--staged\b[\s\S]*\bgit\s+restore\b/
