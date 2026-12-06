---
title: Linear History with git rebase
kind: theory_practice
xp: 10
---
=== theory
`git rebase <target>` replays your current branch's commits one by one on top of `<target>`, producing a clean linear history without extra merge commits:
```sh
git switch feature/ui
git rebase main
```
**Golden rule:** Only rebase private/local branches—never rebase commits that teammates have already pulled from a shared branch.
=== task
You are on `feature/ui` (`"Add button"`), which branched off `"Base"`, while `main` advanced with `"Core update"`:
1. Rebase `feature/ui` onto `main` using `git rebase main`.
2. Print `git log --oneline`.
=== hint
Run `git rebase main` while on `feature/ui`, then `git log --oneline`.
=== setup
git init -b main
echo "v1" > base.txt
git add base.txt
git commit -m "Base"
git switch -c feature/ui
echo "btn" > button.js
git add button.js
git commit -m "Add button"
git switch main
echo "v2" > core.txt
git add core.txt
git commit -m "Core update"
git switch feature/ui
=== starter
# Rebase feature/ui onto main and print git log --oneline
=== solution
git rebase main
git log --oneline
=== tests
expr | feature/ui has 3 linear commits | $git.branch() === "feature/ui" && $git.log("feature/ui").length === 3 && $git.log("feature/ui")[0].parents.length === 1
expr | Add button sits directly on top of Core update | $git.log("feature/ui")[0].message === "Add button" && $git.log("feature/ui")[1].message === "Core update"
includes | Prints rebase confirmation | Successfully rebased
