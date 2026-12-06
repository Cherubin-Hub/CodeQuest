---
title: Pushing Branches and Tags to origin
kind: theory_practice
xp: 10
---
=== theory
Once `origin` is configured, share your local commits and release tags using `git push`:
```sh
git push -u origin main
git push origin --tags
```
- `git push -u origin main` uploads `main` and sets up tracking (`-u`).
- `git push origin --tags` pushes local tags, since `git push` does not upload tags automatically.
=== task
Remote `origin` (`https://github.com/codequest/api-repo.git`) is already configured and `main` has `"Initial API"`:
1. Create a tag `v1.0.0` on `HEAD` (`git tag -a v1.0.0 -m "v1.0.0 release"`).
2. Push `main` to `origin` with `git push -u origin main`.
3. Push tags with `git push origin --tags`.
=== hint
Run `git tag -a v1.0.0 -m "v1.0.0 release"`, `git push -u origin main`, and `git push origin --tags`.
=== setup
==> .cq-remotes.json <==
{
  "https://github.com/codequest/api-repo.git": {
    "url": "https://github.com/codequest/api-repo.git",
    "defaultBranch": "main",
    "branches": {},
    "commits": {},
    "tags": {}
  }
}
==> .cq-setup.sh <==
git init -b main
echo "api v1" > server.js
git add server.js
git commit -m "Initial API"
git remote add origin https://github.com/codequest/api-repo.git
=== starter
# Tag HEAD as v1.0.0, push main to origin, and push tags
=== solution
git tag -a v1.0.0 -m "v1.0.0 release"
git push -u origin main
git push origin --tags
=== tests
expr | Pushes main branch to origin | $git.remoteBranch("origin", "main") === $git.head()
expr | Pushes v1.0.0 tag to origin | $git.remoteTags("origin").includes("v1.0.0")
includes | Prints push summary for main | main -> main
code | Uses git push with --tags | /\bgit\s+push\b[\s\S]*--tags/
