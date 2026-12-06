---
title: Reading a Merge Conflict
kind: theory_practice
xp: 10
---
=== theory
When a teammate's merge fails partway through, read `git status` and the conflict markers carefully to understand what both branches changed:
- `<<<<<<< HEAD` shows your current branch's version.
- `=======` separates the two versions.
- `>>>>>>> <branch>` shows the incoming branch's version.
=== task
A merge from `release/1.3` paused with a conflict in `package.json`:
1. Read `package.json` and update it to keep `"version": "1.3.0"` (valid JSON, no conflict markers).
2. In `commands.sh`, inspect `git status`, stage `package.json`, and finish the merge with `git commit -m "Accept release 1.3.0 version"`.
=== hint
Keep `{ "name": "codequest", "version": "1.3.0" }` in `package.json`, then run `git status`, `git add package.json`, and `git commit -m "Accept release 1.3.0 version"`.
=== setup
==> .cq-setup.sh <==
git init -b main
echo '{ "name": "codequest", "version": "1.1.0" }' > package.json
git add package.json
git commit -m "Init package.json"
git switch -c release/1.3
echo '{ "name": "codequest", "version": "1.3.0" }' > package.json
git add package.json
git commit -m "Bump to 1.3.0"
git switch main
echo '{ "name": "codequest", "version": "1.2.0" }' > package.json
git add package.json
git commit -m "Bump to 1.2.0"
git merge release/1.3
=== starter
==> commands.sh <==
git status
# Stage resolved package.json and complete the merge commit

==> package.json <==
<<<<<<< HEAD
{ "name": "codequest", "version": "1.2.0" }
=======
{ "name": "codequest", "version": "1.3.0" }
>>>>>>> release/1.3
=== solution
==> commands.sh <==
git status
git add package.json
git commit -m "Accept release 1.3.0 version"

==> package.json <==
{ "name": "codequest", "version": "1.3.0" }
=== tests
expr | Clears all unmerged conflicts | $git.conflicts().length === 0
expr | package.json on HEAD keeps 1.3.0 without conflict markers | ($git.fileAt("HEAD", "package.json") || "").includes("1.3.0") && !($git.fileAt("HEAD", "package.json") || "").includes("<<<<<<<")
expr | Completes 2-parent merge commit | $git.log("main")[0].parents.length === 2
includes | Inspects unmerged paths via git status | Unmerged paths:
