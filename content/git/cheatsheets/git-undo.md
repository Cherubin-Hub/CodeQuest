## Undoing Mistakes Safely
- `git restore --staged <file>` unstages changes without discarding working-tree edits; `git restore <file>` discards unstaged edits.
- `git commit --amend -m "New message"` replaces the latest commit with updated staged files and/or message.
- `git reset --soft <rev>` moves `HEAD` while keeping changes staged; `--mixed` (default) unstages them; `--hard` resets working tree and index.
- `git revert <rev>` creates a new inverse commit—safe for shared branches because it never rewrites history.
- `git reflog` records where `HEAD` has pointed locally for recovery.
