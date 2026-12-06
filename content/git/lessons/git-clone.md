---
title: Cloning a Repository with git clone
kind: theory_practice
xp: 10
---
=== theory
To start working on an existing remote project, clone it:
```sh
git clone https://github.com/codequest/starter-app.git my-app
```
`git clone <url> <dir>` creates `<dir>`, initializes `.git/`, configures `origin`, downloads all commits, and checks out the default branch. *(In this sandbox, `git clone` places you directly inside the cloned directory—no `cd` needed.)*
=== task
1. Clone `https://github.com/codequest/starter-app.git` into `my-app`.
2. Inside the cloned repo, create `feature.txt` containing `hello` (`echo "hello" > feature.txt`).
3. Stage `feature.txt` and commit with `"Add feature note"`.
=== hint
Run `git clone https://github.com/codequest/starter-app.git my-app`, then `echo "hello" > feature.txt`, `git add feature.txt`, and `git commit -m "Add feature note"`.
=== starter
# Clone starter-app into my-app, create feature.txt, stage and commit
=== solution
git clone https://github.com/codequest/starter-app.git my-app
echo "hello" > feature.txt
git add feature.txt
git commit -m "Add feature note"
=== tests
expr | Clones starter-app with origin remote configured | $git.initialized() && $git.remotes().origin && $git.remotes().origin.url === "https://github.com/codequest/starter-app.git"
expr | Commits feature.txt on top of Initial commit | $git.log().length === 2 && $git.headMessage() === "Add feature note" && $git.fileAt("HEAD", "README.md") !== null && $git.fileAt("HEAD", "feature.txt") === "hello\n"
includes | Prints Cloning into my-app | Cloning into 'my-app'...
