---
title: Amending the Latest Commit
kind: theory_practice
xp: 10
---
=== theory
Forgot to stage a file or made a typo in your most recent commit message? Replace the tip commit locally with `--amend`:
```sh
git add forgotten.js
git commit --amend -m "Corrected message"
```
- `--amend` creates a replacement commit with the same parent as `HEAD`, keeping your commit log clean.
- Only amend local commits that have not been pushed to a shared branch.
=== task
The latest commit `"Add indexx"` has a typo and forgot to include `index.test.js`:
1. Stage `index.test.js` with `git add index.test.js`.
2. Amend the last commit with the message `"Add index and tests"`.
=== hint
Run `git add index.test.js` followed by `git commit --amend -m "Add index and tests"`.
=== setup
git init -b main
echo "init" > README.md
git add README.md
git commit -m "Initial commit"
echo "code" > index.js
echo "test" > index.test.js
git add index.js
git commit -m "Add indexx"
=== starter
# Stage index.test.js and amend the latest commit message to "Add index and tests"
=== solution
git add index.test.js
git commit --amend -m "Add index and tests"
=== tests
expr | Keeps commit count at 2 | $git.log().length === 2
expr | Updates latest commit message | $git.headMessage() === "Add index and tests"
expr | Includes both index.js and index.test.js in HEAD | $git.fileAt("HEAD", "index.js") !== null && $git.fileAt("HEAD", "index.test.js") !== null
code | Uses git commit --amend | /\bgit\s+commit\b[\s\S]*--amend/
