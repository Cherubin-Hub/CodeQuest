## Diffs, History and Ignoring Files
- `git diff` compares unstaged working-tree edits against the index; `git diff --staged` compares staged changes against `HEAD`.
- `.gitignore` lists patterns (`*.log`, `.env`, `dist/`, `node_modules/`) for files Git should not track.
- `git rm --cached <file>` untracks a committed file while keeping it on disk; `git rm <file>` deletes it from both index and disk.
- `git mv <old> <new>` renames or moves a tracked file and stages the rename.
- `git show <rev>` prints commit metadata and details for `HEAD` or any revision.
