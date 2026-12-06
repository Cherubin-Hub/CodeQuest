---
title: Recap: Clean Repository Audit
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine `.gitignore`, `git rm --cached`, `git rm`, `git mv`, and `git diff --staged` to audit a messy repository before committing.
=== task
This repo has tracked `.env`, obsolete `old.js`, modified `index.js`, and untracked `app.log`:
1. Untrack `.env` with `git rm --cached .env` (keep `.env` on disk).
2. Remove `old.js` with `git rm old.js`.
3. Move `index.js` to `src/index.js` with `git mv`.
4. Update `.gitignore` to ignore `*.log` and `.env`, stage `.gitignore` and `src/index.js`, inspect `git diff --staged`, and commit `"Audit and clean repository"`.
=== hint
Notice `git mv index.js src/index.js` moves the modified `v2` file and stages it; remember to stage `.gitignore` too and leave `app.log` untracked.
=== setup
==> .cq-setup.sh <==
git init -b main
echo "v1" > index.js
echo "legacy" > old.js
echo "KEY=abc" > .env
git add .
git commit -m "Seed repo"
echo "v2" > index.js
echo "debug" > app.log
=== starter
==> commands.sh <==
# Clean up .env, old.js, move index.js -> src/index.js, stage .gitignore, run git diff --staged, and commit

==> .gitignore <==
# Ignore *.log and .env
=== solution
==> commands.sh <==
git rm --cached .env
git rm old.js
mkdir -p src
git mv index.js src/index.js
git add .gitignore
git diff --staged
git commit -m "Audit and clean repository"

==> .gitignore <==
*.log
.env
=== tests
expr | Moves v2 index.js to src/index.js | $git.fileAt("HEAD", "src/index.js") === "v2\n" && $git.fileAt("HEAD", "index.js") === null
expr | Deletes old.js and untracks .env while keeping .env on disk | $git.fileAt("HEAD", "old.js") === null && $git.fileAt("HEAD", ".env") === null && $exists(".env")
expr | Commits .gitignore and excludes app.log | ($git.fileAt("HEAD", ".gitignore") || "").includes("*.log") && $git.fileAt("HEAD", "app.log") === null && $git.headMessage() === "Audit and clean repository"
includes | Inspects staged changes with git diff --staged | diff --git
