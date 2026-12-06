---
title: Challenge: Conflict-Free Release Cherry-Pick
kind: mastery
xp: 25
gems: 5
---
=== theory
Prepare a clean release by cherry-picking an isolated bugfix from `dev`, merging a release branch with conflict resolution, and tagging the release commit.
=== task
Starting on `main`:
1. Cherry-pick only `"Fix crash"` (`dev`) from `dev` (`git cherry-pick dev`), leaving `"Experimental UI"` behind.
2. Merge `release/1.1` into `main` (which conflicts on `env.txt`), resolve `env.txt` to `MODE=prod`, stage `env.txt`, and commit `"Release 1.1 with prod mode"`.
3. Tag `HEAD` as `v1.1.0` (`git tag -a v1.1.0 -m "Release 1.1.0"`).
=== hint
Use `git cherry-pick dev` (since `"Fix crash"` is at the tip of `dev`), then `git merge release/1.1`, overwrite `env.txt` with `echo "MODE=prod" > env.txt`, `git add env.txt`, `git commit -m "Release 1.1 with prod mode"`, and `git tag -a v1.1.0 -m "Release 1.1.0"`.
=== setup
git init -b main
echo "MODE=dev" > env.txt
echo "v1" > app.js
git add .
git commit -m "Base"
git switch -c dev
echo "ui" > ui.js
git add ui.js
git commit -m "Experimental UI"
echo "patched" > crashfix.js
git add crashfix.js
git commit -m "Fix crash"
git switch main
git switch -c release/1.1
echo "MODE=staging" > env.txt
git add env.txt
git commit -m "Staging env"
git switch main
echo "MODE=prod" > env.txt
git add env.txt
git commit -m "Prod env"
=== starter
# Cherry-pick dev tip onto main, merge & resolve release/1.1, and tag v1.1.0
=== solution
git cherry-pick dev
git merge release/1.1
echo "MODE=prod" > env.txt
git add env.txt
git commit -m "Release 1.1 with prod mode"
git tag -a v1.1.0 -m "Release 1.1.0"
=== tests
expr | main gets crashfix.js without ui.js | $git.fileAt("main", "crashfix.js") === "patched\n" && $git.fileAt("main", "ui.js") === null
expr | Resolves env.txt conflict to MODE=prod with 2-parent merge commit | $git.conflicts().length === 0 && ($git.fileAt("main", "env.txt") || "").trim() === "MODE=prod" && $git.log("main")[0].parents.length === 2
expr | Tags release commit as v1.1.0 | $git.tags().includes("v1.1.0")
