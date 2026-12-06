---
title: Reading Remote & Tag State
kind: theory_practice
xp: 10
---
=== theory
Before deploying or tagging a release, verify your remote configuration and check whether `origin` has newer commits:
- `git remote -v` confirms where `origin` points.
- `git fetch origin` + `git show origin/main` lets you read incoming remote commits before merging them with `git pull origin main`.
=== task
Local `main` is behind `origin/main`:
1. Inspect the remote with `git remote -v`.
2. Fetch `origin` and read the remote tip with `git show origin/main`.
3. Pull `origin main` and tag the updated `HEAD` with annotated tag `v2.0.0` (`-m "Release 2.0.0"`).
=== hint
Run `git remote -v`, `git fetch origin`, `git show origin/main`, `git pull origin main`, and `git tag -a v2.0.0 -m "Release 2.0.0"`.
=== setup
==> .cq-remotes.json <==
{
  "https://github.com/codequest/web.git": {
    "url": "https://github.com/codequest/web.git",
    "defaultBranch": "main",
    "branches": { "main": "d000002" },
    "commits": {
      "d000001": {
        "hash": "d000001",
        "message": "Init web",
        "parents": [],
        "tree": { "index.html": "<h1>Web</h1>\n" },
        "author": "CodeQuest <bot@codequest.local>",
        "seq": 1
      },
      "d000002": {
        "hash": "d000002",
        "message": "Update API URL",
        "parents": ["d000001"],
        "tree": { "index.html": "<h1>Web</h1>\n", "api.js": "export const URL = 'https://api.codequest.dev';\n" },
        "author": "CodeQuest <bot@codequest.local>",
        "seq": 2
      }
    },
    "tags": {}
  }
}
==> .cq-setup.sh <==
git clone https://github.com/codequest/web.git .
git reset --hard d000001
=== starter
git remote -v
# Fetch origin, inspect origin/main with git show, pull origin main, and tag v2.0.0
=== solution
git remote -v
git fetch origin
git show origin/main
git pull origin main
git tag -a v2.0.0 -m "Release 2.0.0"
=== tests
expr | Syncs local main to d000002 with api.js | $git.head() === "d000002" && $git.fileAt("main", "api.js") !== null
expr | Tags synced commit with v2.0.0 | $git.tags().includes("v2.0.0")
includes | Inspects Update API URL commit on origin/main | Update API URL
