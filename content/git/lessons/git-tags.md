---
title: Release Milestones with git tag
kind: theory_practice
xp: 10
---
=== theory
Tags pin meaningful human-readable names (like `v1.0.0`) to specific release commits:
- `git tag v1.0.0` creates a lightweight tag pointing to `HEAD`.
- `git tag -a v1.0.0 -m "First release"` creates an **annotated** tag storing tagger metadata and a message.
- `git tag` lists all tags; `git tag -d <name>` deletes a tag.
=== task
On `main`:
1. Create an annotated tag `v1.0.0` with message `"First release"` at `HEAD`.
2. Create a temporary lightweight tag `temp-rc`, then delete it with `git tag -d temp-rc`.
3. Print all tags with `git tag`.
=== hint
Run `git tag -a v1.0.0 -m "First release"`, `git tag temp-rc`, `git tag -d temp-rc`, and `git tag`.
=== setup
git init -b main
echo "v1" > app.js
git add app.js
git commit -m "Release candidate"
echo "draft" > notes.txt
git add notes.txt
git commit -m "Update notes"
=== starter
# Create annotated tag v1.0.0, create & delete temp-rc, and list tags
=== solution
git tag -a v1.0.0 -m "First release"
git tag temp-rc
git tag -d temp-rc
git tag
=== tests
expr | Tag v1.0.0 exists and temp-rc is deleted | $git.tags().includes("v1.0.0") && !$git.tags().includes("temp-rc")
includes | Lists v1.0.0 | v1.0.0
code | Uses annotated tag and deletes temp tag | /\bgit\s+tag\s+-a\b[\s\S]*\bgit\s+tag\s+-d\b/
