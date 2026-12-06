---
title: Reading a Multi-Script CLI Tool
kind: theory_practice
xp: 10
---
=== theory
Real shell projects split helpers into separate files under `lib/` or `bin/` and invoke them from an entry script (`main.sh`):
- Inspect the entry script first to see what arguments or environment variables it expects to pass.
- Read the helper script to see how `$1`, `${1:-default}`, or exit codes behave.
=== task
Read `lib/greet.sh` and `main.sh`, then update `main.sh` so it runs `bash lib/greet.sh "CodeQuest"`.
=== hint
Replace the comment in `main.sh` with `bash lib/greet.sh "CodeQuest"`.
=== starter
==> main.sh <==
#!/usr/bin/env bash
# Read lib/greet.sh, then invoke it with argument "CodeQuest"

==> lib/greet.sh <==
#!/usr/bin/env bash
TARGET="${1:-World}"
echo "Hello, $TARGET!"
=== solution
==> main.sh <==
#!/usr/bin/env bash
bash lib/greet.sh "CodeQuest"

==> lib/greet.sh <==
#!/usr/bin/env bash
TARGET="${1:-World}"
echo "Hello, $TARGET!"
=== tests
output | Greets CodeQuest | Hello, CodeQuest!
code | Invokes lib/greet.sh | /lib\/greet\.sh/
