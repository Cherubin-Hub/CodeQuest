## Reading Existing Repositories
- Inspect state before acting: `git status`, `git branch`, `git log --oneline`, and `git remote -v`.
- Read staged vs unstaged diffs (`git diff --staged`, `git diff`) to verify what will enter the next commit.
- When resolving conflicts, inspect `<<<<<<< HEAD ... ======= ... >>>>>>>` markers carefully before staging.
- Check `git stash list` and `git reflog` before resetting or discarding local work.
