---
title: Locating Files with find
kind: theory_practice
xp: 10
---
=== theory
`find` walks a directory tree and filters entries by type, name, or depth:
- `find src -type f -name "*.ts"` locates all `.ts` files inside `src`.
- `-type d` matches directories only.
- `-maxdepth N` limits how many directory levels `find` descends.
=== task
Given the `src/` and `docs/` tree:
1. Find all `.ts` files under `src`, piped through `sort`.
2. Find directories under `src` with `-maxdepth 1 -type d`, piped through `sort`.
=== hint
Run `find src -type f -name "*.ts" | sort` and `find src -maxdepth 1 -type d | sort`.
=== setup
==> src/index.ts <==
export {}
==> src/utils/log.ts <==
export {}
==> src/old.bak <==
tmp
==> docs/guide.md <==
# Guide
=== starter
#!/usr/bin/env bash
# Find all .ts files under src (sorted), then directories under src up to depth 1 (sorted)
=== solution
#!/usr/bin/env bash
find src -type f -name "*.ts" | sort
find src -maxdepth 1 -type d | sort
=== tests
output | Prints sorted .ts files and src directories | src/index.ts\nsrc/utils/log.ts\nsrc\nsrc/utils
code | Uses find with -name and -type | /\bfind\b[\s\S]*-name\b[\s\S]*-type\b/
