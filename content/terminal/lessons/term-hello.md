---
title: Hello, Shell
kind: theory_practice
xp: 10
---
=== theory
A shell script runs commands line by line from top to bottom. Lines starting with `#` are comments.

Use `echo` to print text, `whoami` to print the current user, and `hostname` to print the machine name:
```bash
echo "Hello, Terminal!"
whoami
```
=== task
Write a shell script that prints three lines:
1. `Shell Ready` (using `echo`)
2. The current username (using `whoami`)
3. The machine hostname (using `hostname`)
=== hint
Run `echo "Shell Ready"`, `whoami`, and `hostname` on separate lines.
=== starter
#!/usr/bin/env bash
# Print Shell Ready, current user, and hostname
=== solution
#!/usr/bin/env bash
echo "Shell Ready"
whoami
hostname
=== tests
output | Prints ready message, user, and hostname | Shell Ready\ndev\ncodequest-vm
code | Uses echo | /\becho\b/
code | Uses whoami and hostname | /\bwhoami\b[\s\S]*\bhostname\b/
