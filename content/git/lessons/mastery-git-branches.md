---
title: Challenge: Parallel Feature Branches
kind: mastery
xp: 25
gems: 5
---
=== theory
Teams develop features on separate branches rooted at `main` so unfinished work never interferes with teammates' code.
=== task
Starting from `main` (which has `"Core v1"`):
1. Create and switch to `feature/auth`, create `auth.js` with `auth=true`, stage it, and commit `"Add auth"`.
2. Switch back to `main`, create and switch to `feature/ui`, create `ui.js` with `theme=dark`, stage it, and commit `"Add UI"`.
3. Switch back to `main`, create a temporary branch `draft`, delete `draft` with `git branch -d draft`, and stay on `main`.
=== hint
Always switch back to `main` before creating the next independent feature branch (`feature/ui`) so `feature/ui` does not include `auth.js`.
=== setup
git init -b main
echo "v1" > core.js
git add core.js
git commit -m "Core v1"
=== starter
# Build isolated feature/auth and feature/ui branches from main, clean up draft, and end on main
=== solution
git switch -c feature/auth
echo "auth=true" > auth.js
git add auth.js
git commit -m "Add auth"
git switch main
git switch -c feature/ui
echo "theme=dark" > ui.js
git add ui.js
git commit -m "Add UI"
git switch main
git branch draft
git branch -d draft
=== tests
expr | Ends on main with only the Core v1 commit | $git.branch() === "main" && $git.log("main").length === 1
expr | feature/auth contains auth.js and not ui.js | $git.fileAt("feature/auth", "auth.js") === "auth=true\n" && $git.fileAt("feature/auth", "ui.js") === null
expr | feature/ui contains ui.js and not auth.js | $git.fileAt("feature/ui", "ui.js") === "theme=dark\n" && $git.fileAt("feature/ui", "auth.js") === null
expr | draft branch is deleted | !$git.branches().includes("draft")
