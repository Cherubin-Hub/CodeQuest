---
title: Fast-Forward Merges
kind: theory_practice
xp: 10
---
=== theory
When you merge a branch into `main` and `main` has **no new commits** since the branch was created, Git performs a **fast-forward merge**:
- Instead of creating a merge commit, Git simply moves the `main` pointer forward to match the feature branch.
- Use `git merge --no-ff <branch>` when you explicitly want a merge commit even if a fast-forward is possible.
=== task
You are on `main`, and `feature/footer` is one commit ahead (`"Add footer"`):
1. Merge `feature/footer` into `main` using `git merge feature/footer`.
2. Delete the merged `feature/footer` branch with `git branch -d feature/footer`.
=== hint
Run `git merge feature/footer` while on `main`, then `git branch -d feature/footer`.
=== setup
git init -b main
echo "v1" > app.js
git add app.js
git commit -m "Base app"
git switch -c feature/footer
echo "footer" > footer.html
git add footer.html
git commit -m "Add footer"
git switch main
=== starter
# Fast-forward merge feature/footer into main and delete the merged branch
=== solution
git merge feature/footer
git branch -d feature/footer
=== tests
expr | main fast-forwards to Add footer with footer.html | $git.branch() === "main" && $git.headMessage() === "Add footer" && $git.fileAt("main", "footer.html") === "footer\n"
expr | Deletes merged feature/footer branch | !$git.branches().includes("feature/footer")
includes | Prints Fast-forward merge output | Fast-forward
