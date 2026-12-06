## Stashing, Rebasing, Tags and Cherry-Pick
- `git stash push -m "msg"` saves uncommitted changes cleanly; `git stash list` inspects stashes; `git stash pop` reapplies and drops `stash@{0}`.
- `git cherry-pick <rev>` copies a single commit from another branch onto the current `HEAD`.
- `git rebase <branch>` replays your branch's commits linearly onto `<branch>` (avoid rebasing shared public branches).
- `git tag <name>` creates a lightweight tag; `git tag -a <name> -m "msg"` creates an annotated release tag; `git tag -d <name>` deletes a tag.
