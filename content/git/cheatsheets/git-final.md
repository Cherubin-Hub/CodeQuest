## Final Git Workflows
- Stash work-in-progress before switching to an urgent hotfix branch, tag the release, then pop your stash back on the feature branch.
- Use `git cherry-pick <rev>` to pull a single bugfix without merging unfinished work.
- Keep feature branches tidy with `.gitignore`, `git branch -D`, and `git rebase main` before fast-forwarding `main`.
