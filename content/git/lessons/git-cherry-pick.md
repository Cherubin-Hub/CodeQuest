---
title: Copying Specific Commits with cherry-pick
kind: theory_practice
xp: 10
---
=== theory
Sometimes another branch contains an important bugfix you need on `main` right now, mixed among unfinished experimental commits. Instead of merging the whole branch, copy just that commit with `git cherry-pick`:
```sh
git cherry-pick dev~1
```
`git cherry-pick <rev>` replays the diff of `<rev>` onto your current branch as a brand-new commit.
=== task
Branch `dev` has three commits after `"Base"`:
- `"Experimental feature"` (`exp.js`)
- `"Patch auth bug"` (`security.txt`) — at `dev~1`
- `"Work in progress"` (`wip.txt`) — at `dev`

On `main`:
1. Cherry-pick only `"Patch auth bug"` using `git cherry-pick dev~1`.
2. Print `git log --oneline`.
=== hint
Run `git cherry-pick dev~1` while on `main`, then `git log --oneline`.
=== setup
git init -b main
echo "v1" > app.js
git add app.js
git commit -m "Base"
git switch -c dev
echo "exp1" > exp.js
git add exp.js
git commit -m "Experimental feature"
echo "fix" > security.txt
git add security.txt
git commit -m "Patch auth bug"
echo "draft" > wip.txt
git add wip.txt
git commit -m "Work in progress"
git switch main
=== starter
# Cherry-pick Patch auth bug (dev~1) onto main and print git log --oneline
=== solution
git cherry-pick dev~1
git log --oneline
=== tests
expr | main receives Patch auth bug commit and security.txt | $git.branch() === "main" && $git.headMessage() === "Patch auth bug" && $git.fileAt("main", "security.txt") === "fix\n"
expr | main does not pull Experimental feature or WIP | $git.fileAt("main", "exp.js") === null && $git.fileAt("main", "wip.txt") === null && $git.log("main").length === 2
code | Uses git cherry-pick | /\bgit\s+cherry-pick\b/
