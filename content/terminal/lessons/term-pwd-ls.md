---
title: Paths, pwd, cd, and ls
kind: theory_practice
xp: 10
---
=== theory
Every shell session tracks a current working directory:
- `pwd` prints the current directory path (starts in `/workspace`).
- `cd <dir>` changes directory (`..` moves up one level, `~` jumps to `/home/dev`, `-` returns to `$OLDPWD`).
- `ls` lists directory contents; `ls -a` includes hidden dotfiles starting with `.`.
=== task
1. Change directory into `app` (`cd app`).
2. Print the working directory with `pwd`.
3. List all entries in `app`, including hidden files, with `ls -a`.
=== hint
Use `cd app`, then `pwd`, then `ls -a`.
=== setup
==> app/README.md <==
# App
==> app/.env <==
PORT=3000
==> app/src/main.sh <==
echo ok
=== starter
#!/usr/bin/env bash
# Change into app, print pwd, and list all files including hidden ones
=== solution
#!/usr/bin/env bash
cd app
pwd
ls -a
=== tests
output | Prints /workspace/app and lists .env, README.md, src | /workspace/app\n.env\nREADME.md\nsrc
expr | Ends in /workspace/app | $cwd() === "/workspace/app"
code | Uses ls -a | /\bls\s+-[a-zA-Z]*a/
