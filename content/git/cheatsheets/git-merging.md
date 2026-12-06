## Merging and Conflict Resolution
- `git merge <branch>` fast-forwards when the current branch has no new commits (`--no-ff` forces a merge commit).
- When both branches have new commits on different files, Git creates a 3-way merge commit with two parents.
- Conflicting edits insert `<<<<<<< HEAD`, `=======`, and `>>>>>>> <branch>` markers.
- Resolve conflicts by editing the file to remove markers, staging with `git add <file>`, and finishing with `git commit` (or `git merge --continue`; cancel with `git merge --abort`).
