---
title: Debugging Permissions and Exit Codes
kind: theory_practice
xp: 10
---
=== theory
When executing `./bin/audit.sh` directly, the kernel checks execute permissions (`x`). Without execute bits, the shell exits with status `126` (`Permission denied`).
=== task
`script.sh` currently fails because `bin/audit.sh` is not executable (`644`).
Fix `script.sh` by granting execute permissions (`chmod +x bin/audit.sh` or `chmod 755 bin/audit.sh`) before running `./bin/audit.sh`.
=== hint
Add `chmod +x bin/audit.sh` on the line before `./bin/audit.sh`.
=== setup
==> bin/audit.sh <==
echo "AUDIT_OK"
==> .cq-setup.sh <==
chmod 644 bin/audit.sh
=== starter
#!/usr/bin/env bash
# Fails with 126 Permission denied until bin/audit.sh has execute permissions
./bin/audit.sh
=== solution
#!/usr/bin/env bash
chmod +x bin/audit.sh
./bin/audit.sh
=== tests
output | Runs audit script cleanly | AUDIT_OK
exitcode | Exits 0 | 0
expr | bin/audit.sh is executable | $perms("bin/audit.sh") === "755"
