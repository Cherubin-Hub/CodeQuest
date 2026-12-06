---
title: Resetting Local Commits
kind: theory_practice
xp: 10
---
=== theory
`git reset` moves the current branch pointer backward to an earlier commit, with three modes controlling the staging area and working directory:
- `git reset --soft HEAD~1`: moves `HEAD` back 1 commit, keeping changes **staged**.
- `git reset --mixed HEAD~1` (default): moves `HEAD` back and unstages changes, keeping them in the **working tree**.
- `git reset --hard HEAD~1`: moves `HEAD` back and **discards** changes from both the index and working tree.
=== task
This repo has three commits: `"Stable v1"`, `"WIP scratch"` (`wip.txt`), and `"Accidental commit"` (`bad.txt`):
1. Run `git reset --hard HEAD~1` to completely remove `"Accidental commit"` and `bad.txt`.
2. Run `git reset --soft HEAD~1` to undo `"WIP scratch"` while keeping `wip.txt` staged for a cleaner commit later.
=== hint
Execute `git reset --hard HEAD~1` first, then `git reset --soft HEAD~1`.
=== setup
git init -b main
echo "v1" > app.js
git add app.js
git commit -m "Stable v1"
echo "wip" > wip.txt
git add wip.txt
git commit -m "WIP scratch"
echo "bad" > bad.txt
git add bad.txt
git commit -m "Accidental commit"
=== starter
# Hard-reset Accidental commit, then soft-reset WIP scratch
=== solution
git reset --hard HEAD~1
git reset --soft HEAD~1
=== tests
expr | Moves HEAD back to Stable v1 | $git.log().length === 1 && $git.headMessage() === "Stable v1"
expr | Removes bad.txt from working tree and index | !$exists("bad.txt") && !$git.staged().includes("bad.txt")
expr | Keeps wip.txt staged after --soft reset | $git.staged().includes("wip.txt") && $exists("wip.txt")
