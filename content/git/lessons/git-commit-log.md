---
title: Committing and Viewing History
kind: theory_practice
xp: 10
---
=== theory
A **commit** permanently snapshots everything currently in the staging area along with a descriptive message:
```sh
git commit -m "Initial commit"
git log --oneline
```
- `git commit -m "..."` records a snapshot and advances the current branch pointer.
- `git log --oneline` prints each commit's short hash and message.
=== task
`README.md` is already staged in this repository:
1. Commit it with the message `"Initial commit"`.
2. Create `app.txt` containing `v1` (`echo "v1" > app.txt`), stage it, and commit with `"Add app.txt"`.
3. Print `git log --oneline`.
=== hint
Commit the staged file first with `git commit -m "Initial commit"`, then create, `git add`, and commit `app.txt`, and end with `git log --oneline`.
=== setup
git init -b main
echo "# App" > README.md
git add README.md
=== starter
# Commit staged README.md, add & commit app.txt, and print git log --oneline
=== solution
git commit -m "Initial commit"
echo "v1" > app.txt
git add app.txt
git commit -m "Add app.txt"
git log --oneline
=== tests
expr | Creates 2 commits on main | $git.log().length === 2
expr | Latest commit message is Add app.txt | $git.headMessage() === "Add app.txt"
expr | Initial commit contains README.md | $git.fileAt("HEAD~1", "README.md") === "# App\n"
includes | Prints commit history with Initial commit | Initial commit
