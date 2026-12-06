---
title: Checking Status and Staging Files
kind: theory_practice
xp: 10
---
=== theory
Git uses a **staging area** (the index) between your working directory and commit history:
- `git status` shows untracked, modified, and staged files (`git status -s` prints compact codes like `??` for untracked and `A ` for newly staged).
- `git add <file>` (or `git add .`) copies changes into the staging area ready for the next commit.
=== task
The workspace already has an initialized repository with untracked `README.md` and `index.js`:
1. Inspect the repository with `git status`.
2. Stage both `README.md` and `index.js` using `git add`.
3. Print the compact status with `git status -s`.
=== hint
Run `git status`, then `git add README.md index.js`, and finish with `git status -s`.
=== setup
==> .cq-setup.sh <==
git init -b main
==> README.md <==
# CodeQuest App
==> index.js <==
console.log("hello");
=== starter
# Inspect status, stage README.md and index.js, then print git status -s
=== solution
git status
git add README.md index.js
git status -s
=== tests
expr | Stages README.md and index.js | $git.staged().includes("README.md") && $git.staged().includes("index.js")
includes | Prints short status for staged files | A  README.md
code | Runs git status and git add | /\bgit\s+status\b[\s\S]*\bgit\s+add\b/
