---
title: Adding and Inspecting Remotes
kind: theory_practice
xp: 10
---
=== theory
A **remote** is a named bookmark to a repository hosted on a server (conventionally named `origin`):
```sh
git remote add origin https://github.com/codequest/starter-app.git
git remote -v
```
- `git remote add <name> <url>` registers a remote repository.
- `git remote -v` lists each remote along with its fetch and push URLs.
=== task
This local repository has one commit on `main` and no remotes yet:
1. Add a remote named `origin` pointing to `https://github.com/codequest/starter-app.git`.
2. Print configured remotes with `git remote -v`.
=== hint
Run `git remote add origin https://github.com/codequest/starter-app.git` and then `git remote -v`.
=== setup
git init -b main
echo "# Local" > README.md
git add README.md
git commit -m "Initial commit"
=== starter
# Add origin remote and inspect with git remote -v
=== solution
git remote add origin https://github.com/codequest/starter-app.git
git remote -v
=== tests
expr | Configures origin remote with exact URL | $git.remotes().origin && $git.remotes().origin.url === "https://github.com/codequest/starter-app.git"
includes | Prints origin fetch URL | https://github.com/codequest/starter-app.git (fetch)
code | Uses git remote add and git remote -v | /\bgit\s+remote\s+add\s+origin\b[\s\S]*\bgit\s+remote\s+-v\b/
