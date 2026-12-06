---
title: Three-Way Merges
kind: theory_practice
xp: 10
---
=== theory
When both `main` and a feature branch have added new commits since they diverged, Git cannot fast-forward. Instead, it performs a **three-way merge**:
- Git compares the common ancestor commit (merge base) with both branch tips.
- If they modified **different files** (or non-overlapping regions), Git automatically combines them and creates a **merge commit** with **two parents**.
=== task
Both `main` (added `styles.css`) and `feature/nav` (added `nav.html`) diverged from `"Initial site"`:
1. Merge `feature/nav` into `main` with `git merge feature/nav`.
2. Print `git log --oneline`.
=== hint
On `main`, run `git merge feature/nav` and then `git log --oneline`.
=== setup
git init -b main
echo "base" > index.html
git add index.html
git commit -m "Initial site"
git switch -c feature/nav
echo "<nav>Menu</nav>" > nav.html
git add nav.html
git commit -m "Add navbar"
git switch main
echo "body { margin: 0; }" > styles.css
git add styles.css
git commit -m "Add styles"
=== starter
# Merge feature/nav into main (3-way merge) and print git log --oneline
=== solution
git merge feature/nav
git log --oneline
=== tests
expr | Merge commit on main has 2 parents | $git.log("main")[0].parents.length === 2
expr | main includes both nav.html and styles.css | $git.fileAt("main", "nav.html") !== null && $git.fileAt("main", "styles.css") !== null
includes | Reports automatic merge | Merge made
