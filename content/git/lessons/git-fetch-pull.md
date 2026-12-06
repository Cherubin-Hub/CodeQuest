---
title: Fetching and Pulling Remote Updates
kind: theory_practice
xp: 10
---
=== theory
Stay in sync with teammates using two complementary commands:
- `git fetch origin`: downloads remote commits and metadata without altering your working branch—safe for inspecting changes first.
- `git pull origin main`: fetches remote commits and immediately merges `origin/main` into your current branch.
=== task
Your local `main` is at `"Init docs"`, while `origin/main` is one commit ahead (`"Add guide"` with `guide.md`):
1. Fetch remote updates safely with `git fetch origin`.
2. Inspect the fetched remote commit with `git show origin/main`.
3. Pull `origin` `main` (`git pull origin main`) so local `main` receives `guide.md`.
=== hint
Run `git fetch origin`, `git show origin/main`, and `git pull origin main`.
=== setup
==> .cq-remotes.json <==
{
  "https://github.com/codequest/docs.git": {
    "url": "https://github.com/codequest/docs.git",
    "defaultBranch": "main",
    "branches": { "main": "c000002" },
    "commits": {
      "c000001": {
        "hash": "c000001",
        "message": "Init docs",
        "parents": [],
        "tree": { "README.md": "# Docs\n" },
        "author": "CodeQuest <bot@codequest.local>",
        "seq": 1
      },
      "c000002": {
        "hash": "c000002",
        "message": "Add guide",
        "parents": ["c000001"],
        "tree": { "README.md": "# Docs\n", "guide.md": "# Guide\n" },
        "author": "CodeQuest <bot@codequest.local>",
        "seq": 2
      }
    },
    "tags": {}
  }
}
==> .cq-setup.sh <==
git clone https://github.com/codequest/docs.git .
git reset --hard c000001
=== starter
# Fetch origin, inspect origin/main with git show, then pull origin main
=== solution
git fetch origin
git show origin/main
git pull origin main
=== tests
expr | Local main fast-forwards to origin/main (c000002) | $git.head() === "c000002" && $git.fileAt("main", "guide.md") === "# Guide\n"
includes | Inspects origin/main commit message | Add guide
includes | Fast-forwards local main | Fast-forward
code | Uses git fetch and git pull | /\bgit\s+fetch\b[\s\S]*\bgit\s+pull\b/
