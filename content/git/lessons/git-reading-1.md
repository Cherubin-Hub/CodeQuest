---
title: Reading Repo History & Branches
kind: theory_practice
xp: 10
---
=== theory
When stepping into an unfamiliar repository, inspect its current state before running mutating commands:
- `git status` shows staged and unstaged work.
- `git diff --staged` reveals what is already queued in the index.
- `git branch` and `git log --oneline` reveal parallel branches and recent commits.
=== task
This repository already has staged edits in `README.md` on `main` and a completed `feature/billing` branch:
1. Run `git status`, `git branch`, and `git diff --staged` to inspect what is waiting.
2. Commit the staged `README.md` edit with `"Update docs"`.
3. Merge `feature/billing` into `main` so `billing.js` is integrated.
=== hint
Inspect first with `git status`, `git branch`, and `git diff --staged`, then run `git commit -m "Update docs"` and `git merge feature/billing`.
=== setup
git init -b main
echo "# App" > README.md
git add README.md
git commit -m "Base"
git switch -c feature/billing
echo "export const tax = 0.1;" > billing.js
git add billing.js
git commit -m "Add billing module"
git switch main
echo "# Billing Docs" > README.md
git add README.md
=== starter
git status
git branch
git diff --staged
# Commit staged README.md ("Update docs") and merge feature/billing into main
=== solution
git status
git branch
git diff --staged
git commit -m "Update docs"
git merge feature/billing
=== tests
includes | Inspects staged diff for Billing Docs | +# Billing Docs
expr | main has both updated README.md and billing.js | $git.fileAt("main", "README.md") === "# Billing Docs\n" && $git.fileAt("main", "billing.js") !== null
expr | Merge commit integrates feature/billing | $git.log("main")[0].parents.length === 2
