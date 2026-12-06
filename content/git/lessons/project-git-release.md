---
title: Final Project: Team Release Workflow
kind: project
xp: 100
gems: 25
---
=== theory
Unite every skill from **Git Fundamentals** to ship a clean release in a cloned team repository:
- Audit and repair local `main` history (`git reset --hard`, `git branch -D`)
- Protect secrets and temporary artifacts (`.gitignore`)
- Rebase and fast-forward a feature branch (`git rebase`, `git merge`)
- Resolve a release conflict (`git merge`, conflict cleanup, `git commit`)
- Tag and publish the release (`git tag -a`, `git push`)
=== task
Complete the end-to-end release workflow in `commands.sh`:
1. **Clean local `main`**:
   - Undo the accidental `"Temp debug"` commit (`git reset --hard HEAD~1`).
   - Delete the stale `old-spike` branch (`git branch -D old-spike`).
2. **Add ignore rules**:
   - Write `*.tmp` and `.env` to `.gitignore` (`printf "*.tmp\n.env\n" > .gitignore`), stage `.gitignore`, and commit `"Add gitignore"`.
3. **Integrate `feature/metrics`**:
   - Switch to `feature/metrics`, rebase it onto `main`, switch back to `main`, fast-forward merge `feature/metrics`, and delete `feature/metrics`.
4. **Resolve `release/prep` conflict**:
   - Merge `release/prep` into `main`, resolve the conflict in `version.txt` to `1.1.0`, stage `version.txt`, and commit `"Release v1.1.0"`.
5. **Tag and push**:
   - Create an annotated tag `v1.1.0` (`-m "Release 1.1.0"`).
   - Push `main` (`git push origin main`) and tags (`git push origin --tags`) to `origin`, then print `git log --oneline`.
=== hint
Follow the 5 stages in exact order. Remember to create `.gitignore` *after* `git reset --hard HEAD~1` so the hard reset does not wipe it, and use `echo "1.1.0" > version.txt` to replace the conflict markers cleanly before `git add version.txt` and `git commit -m "Release v1.1.0"`.
=== setup
==> .cq-remotes.json <==
{
  "https://github.com/codequest/release-hub.git": {
    "url": "https://github.com/codequest/release-hub.git",
    "defaultBranch": "main",
    "branches": { "main": "c100001" },
    "commits": {
      "c100001": {
        "hash": "c100001",
        "message": "Initial release hub",
        "parents": [],
        "tree": {
          "README.md": "# Release Hub\n",
          "version.txt": "1.0.0\n"
        },
        "author": "CodeQuest <bot@codequest.local>",
        "seq": 1
      }
    },
    "tags": {}
  }
}
==> .cq-setup.sh <==
git clone https://github.com/codequest/release-hub.git .
git switch -c feature/metrics
echo "export const track = () => {};" > metrics.js
git add metrics.js
git commit -m "Add metrics module"
git switch main
git switch -c release/prep
echo "1.1.0-rc1" > version.txt
git add version.txt
git commit -m "Bump rc1 version"
git switch main
git branch old-spike
echo "1.0.1" > version.txt
git add version.txt
git commit -m "Prepare patch version"
echo "debug" > debug.tmp
git add debug.tmp
git commit -m "Temp debug"
=== starter
# 1. Reset Temp debug commit (HEAD~1) and delete old-spike
# 2. Create .gitignore (*.tmp and .env) and commit "Add gitignore"
# 3. Rebase feature/metrics onto main, fast-forward main, and delete feature/metrics
# 4. Merge release/prep, resolve version.txt to 1.1.0, and commit "Release v1.1.0"
# 5. Tag v1.1.0, push main and tags to origin, and print git log --oneline
=== solution
git reset --hard HEAD~1
git branch -D old-spike
printf "*.tmp\n.env\n" > .gitignore
git add .gitignore
git commit -m "Add gitignore"
git switch feature/metrics
git rebase main
git switch main
git merge feature/metrics
git branch -d feature/metrics
git merge release/prep
echo "1.1.0" > version.txt
git add version.txt
git commit -m "Release v1.1.0"
git tag -a v1.1.0 -m "Release 1.1.0"
git push origin main
git push origin --tags
git log --oneline
=== tests
expr | Removes Temp debug commit and deletes old-spike & feature/metrics | !$git.branches().includes("old-spike") && !$git.branches().includes("feature/metrics") && $git.fileAt("main", "debug.tmp") === null
expr | Commits .gitignore ignoring *.tmp and .env | ($git.fileAt("main", ".gitignore") || "").includes("*.tmp") && ($git.fileAt("main", ".gitignore") || "").includes(".env")
expr | Integrates metrics.js and resolves version.txt to 1.1.0 without conflicts | $git.conflicts().length === 0 && $git.fileAt("main", "metrics.js") !== null && ($git.fileAt("main", "version.txt") || "").trim() === "1.1.0" && $git.log("main")[0].parents.length === 2
expr | Tags v1.1.0 and pushes main and tags to origin | $git.tags().includes("v1.1.0") && $git.remoteBranch("origin", "main") === $git.head() && $git.remoteTags("origin").includes("v1.1.0")
includes | Prints pushed main ref and log | Release v1.1.0
