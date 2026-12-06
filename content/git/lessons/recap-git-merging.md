---
title: Recap: Integrate Two Feature Branches
kind: mastery
xp: 20
gems: 4
---
=== theory
Real releases often combine clean 3-way merges with conflicting merges before cleaning up finished feature branches.
=== task
On `main`, integrate both `feature/logging` and `feature/rename`:
1. Merge `feature/logging` into `main` (clean 3-way merge).
2. Merge `feature/rename` into `main` (triggers a conflict in `settings.txt`), resolve `settings.txt` so it contains only `APP_NAME=CodeQuest Pro`, stage `settings.txt`, and commit `"Merge feature/rename keeping Pro"`.
3. Delete both `feature/logging` and `feature/rename`.
=== hint
Use `echo "APP_NAME=CodeQuest Pro" > settings.txt` after `git merge feature/rename`, then `git add settings.txt` and `git commit -m "..."`, followed by `git branch -d feature/logging feature/rename` (or two separate `git branch -d` calls).
=== setup
git init -b main
echo "APP_NAME=Quest" > settings.txt
git add settings.txt
git commit -m "Initial settings"
git switch -c feature/logging
echo "LOG_LEVEL=info" > logging.txt
git add logging.txt
git commit -m "Add logging"
git switch main
git switch -c feature/rename
echo "APP_NAME=CodeQuest" > settings.txt
git add settings.txt
git commit -m "Rename app"
git switch main
echo "APP_NAME=CodeQuest Pro" > settings.txt
git add settings.txt
git commit -m "Pro branding"
=== starter
# Merge feature/logging, merge & resolve feature/rename, and delete both branches
=== solution
git merge feature/logging
git merge feature/rename
echo "APP_NAME=CodeQuest Pro" > settings.txt
git add settings.txt
git commit -m "Merge feature/rename keeping Pro"
git branch -d feature/logging
git branch -d feature/rename
=== tests
expr | No conflicts remain and both feature branches are deleted | $git.conflicts().length === 0 && !$git.branches().includes("feature/logging") && !$git.branches().includes("feature/rename")
expr | main has logging.txt and CodeQuest Pro in settings.txt | $git.fileAt("main", "logging.txt") === "LOG_LEVEL=info\n" && ($git.fileAt("main", "settings.txt") || "").trim() === "APP_NAME=CodeQuest Pro"
expr | HEAD is a 2-parent merge commit | $git.log("main")[0].parents.length === 2
