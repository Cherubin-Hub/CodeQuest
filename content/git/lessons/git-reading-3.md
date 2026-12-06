---
title: Reading Stashes and Reflog
kind: theory_practice
xp: 10
---
=== theory
When recovering work in a local repository, combine `git log --oneline` and `git stash list` to see both committed history and shelved work-in-progress before resetting or popping.
=== task
This repo has an accidental `"Debug print"` commit on `main` (`debug.txt`) AND saved work (`feature.js`) sitting in `stash@{0}`:
1. Run `git log --oneline` and `git stash list` to inspect both.
2. Remove `"Debug print"` with `git reset --hard HEAD~1`.
3. Reapply the stashed work with `git stash pop`, stage `feature.js`, and commit `"Restore stashed feature"`.
=== hint
Notice `git reset --hard HEAD~1` discards `"Debug print"` cleanly so `git stash pop` can restore `feature.js` onto `"Base"`.
=== setup
git init -b main
echo "v1" > app.js
git add app.js
git commit -m "Base"
echo "export const feature = true;" > feature.js
git add feature.js
git stash push -m "feature wip"
echo "debug" > debug.txt
git add debug.txt
git commit -m "Debug print"
=== starter
git log --oneline
git stash list
# Reset Debug print, pop stash@{0}, and commit "Restore stashed feature"
=== solution
git log --oneline
git stash list
git reset --hard HEAD~1
git stash pop
git add feature.js
git commit -m "Restore stashed feature"
=== tests
expr | Removes debug.txt and restores feature.js in HEAD | $git.fileAt("HEAD", "debug.txt") === null && $git.fileAt("HEAD", "feature.js") !== null
expr | Empties stash list and sets HEAD message | $git.stashes().length === 0 && $git.headMessage() === "Restore stashed feature"
includes | Lists stash entry before popping | stash@{0}
