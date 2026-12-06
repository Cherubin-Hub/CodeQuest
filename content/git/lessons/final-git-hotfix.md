---
title: Challenge: Emergency Production Hotfix
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine stashing, branch switching, hotfix committing, annotated tagging, and stash restoration to handle an urgent production bug without losing in-progress feature work.
=== task
You are on `feature/dashboard` with uncommitted `dashboard.js` (`"wip"`) in the working tree:
1. Stash your work with `git stash push -m "dashboard wip"`.
2. Switch to `main`, create `config.js` containing `timeout=5000` (`echo "timeout=5000" > config.js`), stage it, and commit `"Increase timeout"`.
3. Tag `main` at `HEAD` with annotated tag `v1.0.1` (`-m "Hotfix timeout"`).
4. Switch back to `feature/dashboard`, restore your stash with `git stash pop`, stage `dashboard.js`, and commit `"WIP dashboard"`.
=== hint
Remember to `git stash push -m "dashboard wip"` before switching to `main`, and commit `dashboard.js` after `git stash pop` back on `feature/dashboard`.
=== setup
git init -b main
echo "timeout=1000" > config.js
git add config.js
git commit -m "Initial config"
git switch -c feature/dashboard
echo "wip" > dashboard.js
git add dashboard.js
=== starter
# Stash feature/dashboard, ship hotfix + v1.0.1 tag on main, then pop & commit on feature/dashboard
=== solution
git stash push -m "dashboard wip"
git switch main
echo "timeout=5000" > config.js
git add config.js
git commit -m "Increase timeout"
git tag -a v1.0.1 -m "Hotfix timeout"
git switch feature/dashboard
git stash pop
git add dashboard.js
git commit -m "WIP dashboard"
=== tests
expr | main has updated config.js and tag v1.0.1 | $git.fileAt("main", "config.js") === "timeout=5000\n" && $git.tags().includes("v1.0.1") && $git.fileAt("v1.0.1", "config.js") === "timeout=5000\n"
expr | feature/dashboard commits dashboard.js and clears stash | $git.branch() === "feature/dashboard" && $git.fileAt("feature/dashboard", "dashboard.js") === "wip\n" && $git.stashes().length === 0
expr | main does not contain dashboard.js | $git.fileAt("main", "dashboard.js") === null
