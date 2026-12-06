---
title: Challenge: Bootstrap a Versioned Repo
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine repository initialization, author configuration, file creation, staging, and committing to bootstrap a clean project history from scratch.
=== task
Starting from an empty workspace:
1. Initialize a Git repository on branch `main`.
2. Configure `user.name` as `"Linus"` and `user.email` as `"linus@kernel.org"`.
3. Create `src/app.js` containing `console.log("ready");`, stage it, and commit `"Bootstrap app"`.
4. Create `README.md` containing `# Ready`, stage it, and commit `"Add README"`.
5. Print `git log --oneline`.
=== hint
Remember `mkdir -p src` before writing `src/app.js`, or `echo 'console.log("ready");' > src/app.js` creates parent directories automatically in the sandbox.
=== starter
# Bootstrap the repo, configure author, make 2 commits, and print git log --oneline
=== solution
git init -b main
git config user.name "Linus"
git config user.email "linus@kernel.org"
mkdir -p src
echo 'console.log("ready");' > src/app.js
git add src/app.js
git commit -m "Bootstrap app"
echo "# Ready" > README.md
git add README.md
git commit -m "Add README"
git log --oneline
=== tests
expr | Initialized on main with Linus author config | $git.initialized() && $git.branch() === "main" && $git.config("user.name") === "Linus" && $git.config("user.email") === "linus@kernel.org"
expr | Has 2 commits with src/app.js and README.md | $git.log().length === 2 && $git.headMessage() === "Add README" && $git.fileAt("HEAD", "src/app.js") !== null && $git.fileAt("HEAD", "README.md") !== null
includes | Prints compact log containing Bootstrap app | Bootstrap app
