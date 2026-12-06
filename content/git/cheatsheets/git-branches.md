## Branching and Switching
- `git branch` lists local branches (`*` marks the active branch); `git branch <name>` creates a branch without switching.
- `git switch <name>` switches to an existing branch; `git switch -c <name>` creates and switches in one step (legacy: `git checkout -b`).
- `git branch -m <old> <new>` renames a branch.
- `git branch -d <name>` deletes a merged branch (`-D` force-deletes). You cannot delete the branch you are currently on.
