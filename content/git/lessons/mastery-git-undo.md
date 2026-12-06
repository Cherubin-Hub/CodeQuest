---
title: Challenge: Surgical History Repair
kind: mastery
xp: 25
gems: 5
---
=== theory
Choose the right undo tool for each layer: `git restore` for uncommitted edits, `git revert` for shared commits, and `git reflog` to audit every `HEAD` movement.
=== task
Repair this repository cleanly:
1. Unstage `readme.md` (`git restore --staged readme.md`).
2. Discard the `"noise"` edit to `app.js` (`git restore app.js`).
3. Safely revert `"Bad commit"` (`HEAD~1`, which committed `secret.key`) using `git revert HEAD~1` while preserving `"Feature v2"`.
4. Print `git reflog`.
=== hint
Handle the working tree and index first (`git restore --staged readme.md` and `git restore app.js`), then run `git revert HEAD~1` and `git reflog`.
=== setup
git init -b main
echo "v1" > app.js
git add app.js
git commit -m "Release v1"
echo "oops-secret" > secret.key
git add secret.key
git commit -m "Bad commit"
echo "v2" > app.js
git add app.js
git commit -m "Feature v2"
echo "typo" > readme.md
git add readme.md
echo "noise" > app.js
=== starter
# Unstage readme.md, restore app.js, revert HEAD~1, and print git reflog
=== solution
git restore --staged readme.md
git restore app.js
git revert HEAD~1
git reflog
=== tests
expr | Clears staging area and restores app.js to v2 | $git.staged().length === 0 && $file("app.js") === "v2\n"
expr | Reverts Bad commit so secret.key is absent from HEAD | $git.fileAt("HEAD", "secret.key") === null && $git.log().length === 4 && $git.headMessage().startsWith("Revert")
includes | Prints reflog entries | HEAD@{0}
