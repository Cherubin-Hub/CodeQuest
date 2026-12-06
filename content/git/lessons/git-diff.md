---
title: Inspecting Changes with git diff
kind: theory_practice
xp: 10
---
=== theory
Before committing, review exact line-by-line edits with `git diff`:
- `git diff` compares your **working directory** against the **staging area** (unstaged edits).
- `git diff --staged` (or `--cached`) compares the **staging area** against `HEAD` (what will enter the next commit).
=== task
In this repo, `config.env` has a staged change (`port=8080`) while `flags.env` has an unstaged change (`debug=true`):
1. Print staged changes with `git diff --staged`.
2. Print unstaged changes with `git diff`.
3. Commit only the staged change with `"Update port to 8080"`.
=== hint
Run `git diff --staged`, then `git diff`, then `git commit -m "Update port to 8080"` (do not stage `flags.env`).
=== setup
git init -b main
echo "port=3000" > config.env
echo "debug=false" > flags.env
git add .
git commit -m "Initial config"
echo "port=8080" > config.env
git add config.env
echo "debug=true" > flags.env
=== starter
# Inspect staged and unstaged diffs, then commit only the staged change
=== solution
git diff --staged
git diff
git commit -m "Update port to 8080"
=== tests
includes | Shows staged diff for config.env | +port=8080
includes | Shows unstaged diff for flags.env | +debug=true
expr | Commits config.env while leaving flags.env at debug=false in HEAD | $git.headMessage() === "Update port to 8080" && $git.fileAt("HEAD", "config.env") === "port=8080\n" && $git.fileAt("HEAD", "flags.env") === "debug=false\n"
