---
title: Symlinks, basename, and dirname
kind: theory_practice
xp: 10
---
=== theory
Symbolic links let a stable path point to a versioned target:
- `ln -s target link_name` creates a symlink (`ln -sf` overwrites an existing link).
- `readlink link` prints the symlink target (`readlink -f` resolves the full canonical path).
- `basename path` strips directory prefixes; `dirname path` strips the trailing filename.
=== task
1. Create a symlink named `current` pointing to `releases/v2/app.txt`.
2. Print `readlink current`.
3. Print the filename of `/var/log/nginx/access.log` using `basename`.
4. Print the contents of `current` with `cat`.
=== hint
Use `ln -s releases/v2/app.txt current`, then `readlink current`, `basename /var/log/nginx/access.log`, and `cat current`.
=== setup
==> releases/v2/app.txt <==
release-2.0
=== starter
#!/usr/bin/env bash
# Link current -> releases/v2/app.txt, readlink, print basename, and cat current
=== solution
#!/usr/bin/env bash
ln -s releases/v2/app.txt current
readlink current
basename /var/log/nginx/access.log
cat current
=== tests
output | Resolves symlink and prints basename | releases/v2/app.txt\naccess.log\nrelease-2.0
expr | current symlink resolves to app.txt | $exists("current") && $file("current") === "release-2.0"
code | Uses ln -s | /\bln\s+-s\b/
