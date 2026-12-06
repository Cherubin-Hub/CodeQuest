---
title: Switching Branches and Isolated Work
kind: theory_practice
xp: 10
---
=== theory
Use `git switch` (or `git checkout`) to move `HEAD` between branches:
```sh
git switch -c feature/search
# ...edit, stage, commit...
git switch main
```
- `git switch -c <name>` creates a new branch and immediately switches to it (`git checkout -b <name>` is the older equivalent).
- Commits made on `feature/search` do not touch `main` until merged.
=== task
1. Create and switch to `feature/search` using `git switch -c feature/search`.
2. Create `search.js` containing `search()` (`echo "search()" > search.js`), stage it, and commit `"Add search"`.
3. Switch back to `main` with `git switch main`.
=== hint
After committing on `feature/search`, run `git switch main` so `main` stays untouched and `search.js` only exists on `feature/search`.
=== setup
git init -b main
echo "home" > page.txt
git add page.txt
git commit -m "Home page"
=== starter
# Create & switch to feature/search, commit search.js, then switch back to main
=== solution
git switch -c feature/search
echo "search()" > search.js
git add search.js
git commit -m "Add search"
git switch main
=== tests
expr | Switches back to main at the end | $git.branch() === "main"
expr | feature/search has Add search commit with search.js | $git.log("feature/search").length === 2 && $git.fileAt("feature/search", "search.js") === "search()\n"
expr | main remains clean without search.js | $git.fileAt("main", "search.js") === null && !$exists("search.js")
code | Uses git switch | /\bgit\s+switch\b/
