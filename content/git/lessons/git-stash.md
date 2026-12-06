---
title: Saving Work in Progress with git stash
kind: theory_practice
xp: 10
---
=== theory
Need to switch branches immediately without committing half-finished work? Use the **stash**:
```sh
git stash push -m "cart wip"
git stash list
git stash pop
```
- `git stash push -m "..."` saves your staged and working-tree changes onto a stack and cleans the working tree.
- `git stash pop` reapplies the latest stash (`stash@{0}`) and removes it from the stack (`apply` keeps it).
=== task
You are on `feature/cart` with uncommitted `cart.js` in the index:
1. Stash your work with `git stash push -m "cart wip"`.
2. Switch to `main`, create `hotfix.txt` (`echo "fixed" > hotfix.txt`), stage it, and commit `"Urgent fix"`.
3. Switch back to `feature/cart`, restore your stash with `git stash pop`, and commit `"Complete cart"`.
=== hint
After `git stash pop` on `feature/cart`, `cart.js` is restored in the index—run `git commit -m "Complete cart"` (or `git add cart.js && git commit -m "Complete cart"`).
=== setup
git init -b main
echo "v1" > app.js
git add app.js
git commit -m "Base app"
git switch -c feature/cart
echo "wip cart" > cart.js
git add cart.js
=== starter
# Stash feature/cart WIP, commit hotfix on main, pop stash on feature/cart, and commit
=== solution
git stash push -m "cart wip"
git switch main
echo "fixed" > hotfix.txt
git add hotfix.txt
git commit -m "Urgent fix"
git switch feature/cart
git stash pop
git add cart.js
git commit -m "Complete cart"
=== tests
expr | Ends on feature/cart with empty stash stack | $git.branch() === "feature/cart" && $git.stashes().length === 0
expr | main receives Urgent fix with hotfix.txt | $git.fileAt("main", "hotfix.txt") === "fixed\n" && $git.log("main")[0].message === "Urgent fix"
expr | feature/cart commits cart.js | $git.fileAt("feature/cart", "cart.js") === "wip cart\n" && $git.headMessage() === "Complete cart"
