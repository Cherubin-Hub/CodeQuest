---
title: Initializing a Repository and Config
kind: theory_practice
xp: 10
---
=== theory
Git tracks project history inside a hidden `.git/` directory. Before creating commits, initialize a repository and configure your author identity:
```sh
git init -b main
git config user.name "Ada Lovelace"
git config user.email "ada@codequest.dev"
```
- `git init -b main` creates a new repository with `main` as the initial branch.
- `git config` stores `user.name` and `user.email` so every commit records who authored it.
=== task
Initialize a new Git repository on branch `main`, then configure:
1. `user.name` to `"Ada Lovelace"`
2. `user.email` to `"ada@codequest.dev"`
3. Print `git config user.name`.
=== hint
Run `git init -b main`, then `git config user.name "Ada Lovelace"`, `git config user.email "ada@codequest.dev"`, and `git config user.name`.
=== starter
# Initialize a Git repo on branch main and set user.name and user.email
=== solution
git init -b main
git config user.name "Ada Lovelace"
git config user.email "ada@codequest.dev"
git config user.name
=== tests
expr | Initializes a Git repository | $git.initialized()
expr | Sets initial branch to main | $git.branch() === "main"
expr | Sets user.name and user.email | $git.config("user.name") === "Ada Lovelace" && $git.config("user.email") === "ada@codequest.dev"
includes | Prints configured user.name | Ada Lovelace
code | Uses git init and git config | /\bgit\s+init\b[\s\S]*\bgit\s+config\b/
