---
title: Challenge: Repo Cleanup and Rebase
kind: mastery
xp: 25
gems: 5
---
=== theory
Before merging a feature branch into `main`, remove stale branches, commit `.gitignore` rules without tracking log files, and rebase onto `main` for a spotless linear history.
=== task
You are on `feature/search` (`"Add search"`), `main` is ahead with `"Core refactor"`, `debug.log` is untracked, and stale branch `old-exp` exists:
1. Force-delete `old-exp` (`git branch -D old-exp`).
2. Create `.gitignore` containing `*.log` (`echo "*.log" > .gitignore`), stage only `.gitignore`, and commit `"Ignore log files"`.
3. Rebase `feature/search` onto `main` (`git rebase main`).
4. Switch to `main` and fast-forward merge `feature/search`.
=== hint
Do not run `git add .` (which would stage `debug.log`); stage `.gitignore` explicitly with `git add .gitignore`.
=== setup
git init -b main
echo "v1" > app.js
git add app.js
git commit -m "Base"
git branch old-exp
git switch -c feature/search
echo "search()" > search.js
git add search.js
git commit -m "Add search"
git switch main
echo "core()" > core.js
git add core.js
git commit -m "Core refactor"
git switch feature/search
echo "trace" > debug.log
=== starter
# Delete old-exp, commit .gitignore on feature/search, rebase onto main, and fast-forward main
=== solution
git branch -D old-exp
echo "*.log" > .gitignore
git add .gitignore
git commit -m "Ignore log files"
git rebase main
git switch main
git merge feature/search
=== tests
expr | Deletes old-exp branch | !$git.branches().includes("old-exp")
expr | main has linear 4-commit history with no merge commit | $git.branch() === "main" && $git.log("main").length === 4 && $git.log("main")[0].parents.length === 1
expr | main includes .gitignore, search.js, and core.js without debug.log | ($git.fileAt("main", ".gitignore") || "").includes("*.log") && $git.fileAt("main", "search.js") !== null && $git.fileAt("main", "core.js") !== null && $git.fileAt("main", "debug.log") === null
