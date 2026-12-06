---
title: Creating and Listing Branches
kind: theory_practice
xp: 10
---
=== theory
A **branch** in Git is a lightweight movable pointer to a commit:
- `git branch` lists local branches, marking the active branch with `*`.
- `git branch <name>` creates a new branch pointing at `HEAD` without switching away from your current branch.
=== task
Starting on `main`:
1. Create two branches named `feature/login` and `hotfix/typo` using `git branch` (stay on `main`).
2. List all branches with `git branch`.
=== hint
Run `git branch feature/login`, `git branch hotfix/typo`, and `git branch`.
=== setup
git init -b main
echo "base" > app.js
git add app.js
git commit -m "Initial commit"
=== starter
# Create feature/login and hotfix/typo while staying on main, then list branches
=== solution
git branch feature/login
git branch hotfix/typo
git branch
=== tests
expr | Remains on main branch | $git.branch() === "main"
expr | Creates feature/login and hotfix/typo at HEAD | $git.branches().includes("feature/login") && $git.branches().includes("hotfix/typo") && $git.log("feature/login")[0].hash === $git.head()
includes | Lists active branch with asterisk | * main
code | Uses git branch to create branches | /\bgit\s+branch\s+feature\/login\b/
