---
title: Reverting Shared History Safely
kind: theory_practice
xp: 10
---
=== theory
Unlike `git reset` (which rewrites local history), `git revert <commit>` creates a **new commit** that applies the exact opposite changes of an earlier commit:
```sh
git revert HEAD~1
```
Because it never rewrites existing commits, `git revert` is safe to use on `main` and shared branches already pushed to teammates.
=== task
Commit `HEAD~1` (`"Introduce bug"`) changed `server.js` from `"ok"` to `"buggy"`, followed by `"Add README"`:
1. Safely undo `"Introduce bug"` using `git revert HEAD~1`.
2. Print `git log --oneline`.
=== hint
Run `git revert HEAD~1` and `git log --oneline`.
=== setup
git init -b main
echo "ok" > server.js
git add server.js
git commit -m "Start server"
echo "buggy" > server.js
git add server.js
git commit -m "Introduce bug"
echo "docs" > README.md
git add README.md
git commit -m "Add README"
=== starter
# Revert HEAD~1 safely and print git log --oneline
=== solution
git revert HEAD~1
git log --oneline
=== tests
expr | Adds a 4th Revert commit without erasing history | $git.log().length === 4 && $git.headMessage().startsWith("Revert")
expr | Restores server.js to ok while keeping README.md | $git.fileAt("HEAD", "server.js") === "ok\n" && $git.fileAt("HEAD", "README.md") === "docs\n"
code | Uses git revert | /\bgit\s+revert\b/
