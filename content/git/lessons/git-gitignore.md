---
title: Ignoring Files with .gitignore
kind: theory_practice
xp: 10
---
=== theory
A `.gitignore` file lists filename patterns (like `*.log`, `.env`, and `dist/`) that Git should never track:
- Patterns prevent secrets and build artifacts from cluttering `git status` or being staged accidentally.
- If a sensitive file like `.env` was *already* committed earlier, `.gitignore` alone will not untrack it—run `git rm --cached <file>` to remove it from the index while keeping it on disk.
=== task
This repo accidentally committed `.env`, now has an updated `app.js`, and has an untracked `server.log`:
1. Edit `.gitignore` so it contains rules for `*.log`, `.env`, and `dist/`.
2. In `commands.sh`, untrack `.env` with `git rm --cached .env` (keep it in the workspace).
3. Stage `.gitignore` and `app.js` (leaving `server.log` uncommitted) and commit `"Ignore secrets and logs"`.
=== hint
Put `*.log`, `.env`, and `dist/` on separate lines in `.gitignore`, then run `git rm --cached .env`, `git add .gitignore app.js`, and `git commit -m "Ignore secrets and logs"`.
=== setup
==> .cq-setup.sh <==
git init -b main
echo "console.log(1);" > app.js
echo "SECRET=123" > .env
echo "error" > server.log
git add app.js .env
git commit -m "Initial commit"
echo "console.log(2);" > app.js
=== starter
==> commands.sh <==
# Untrack .env, stage .gitignore and app.js, and commit

==> .gitignore <==
# Add ignore rules for *.log, .env, and dist/
=== solution
==> commands.sh <==
git rm --cached .env
git add .gitignore app.js
git commit -m "Ignore secrets and logs"

==> .gitignore <==
*.log
.env
dist/
=== tests
expr | .gitignore defines *.log, .env, and dist/ | ($file(".gitignore") || "").includes("*.log") && ($file(".gitignore") || "").includes(".env") && ($file(".gitignore") || "").includes("dist/")
expr | .env is untracked from HEAD but preserved on disk | $git.fileAt("HEAD", ".env") === null && $exists(".env")
expr | Commits .gitignore and updated app.js without server.log | $git.headMessage() === "Ignore secrets and logs" && $git.fileAt("HEAD", ".gitignore") !== null && $git.fileAt("HEAD", "server.log") === null
