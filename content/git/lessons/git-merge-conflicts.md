---
title: Resolving Merge Conflicts
kind: theory_practice
xp: 15
---
=== theory
When two branches edit the same file differently since their common ancestor, Git pauses the merge and writes conflict markers into the file:
```text
<<<<<<< HEAD
{"port": 3000}
=======
{"port": 8080}
>>>>>>> feature/port
```
To resolve a conflict:
1. Edit the file to keep the desired final content and remove all `<<<<<<<`, `=======`, and `>>>>>>>` markers.
2. Stage the resolved file with `git add <file>`.
3. Complete the merge commit with `git commit -m "..."` (or `git merge --continue`).
=== task
`git merge feature/port` is already in progress with a conflict in `config.json`:
1. Edit `config.json` to keep `{"port": 8080}` (removing all conflict markers).
2. In `commands.sh`, stage `config.json` with `git add config.json` and complete the merge commit (`git commit -m "Resolve port conflict"`).
=== hint
Replace the entire contents of `config.json` with `{"port": 8080}`, then run `git add config.json` and `git commit -m "Resolve port conflict"`.
=== setup
==> .cq-setup.sh <==
git init -b main
echo '{"port": 80}' > config.json
git add config.json
git commit -m "Default port"
git switch -c feature/port
echo '{"port": 8080}' > config.json
git add config.json
git commit -m "Use port 8080"
git switch main
echo '{"port": 3000}' > config.json
git add config.json
git commit -m "Use port 3000"
git merge feature/port
=== starter
==> commands.sh <==
# Stage resolved config.json and finish the merge commit

==> config.json <==
<<<<<<< HEAD
{"port": 3000}
=======
{"port": 8080}
>>>>>>> feature/port
=== solution
==> commands.sh <==
git add config.json
git commit -m "Resolve port conflict"

==> config.json <==
{"port": 8080}
=== tests
expr | Clears all merge conflicts | $git.conflicts().length === 0
expr | config.json keeps 8080 without conflict markers | ($git.fileAt("HEAD", "config.json") || "").includes("8080") && !($git.fileAt("HEAD", "config.json") || "").includes("<<<<<<<")
expr | Creates a 2-parent merge commit on main | $git.log("main")[0].parents.length === 2
