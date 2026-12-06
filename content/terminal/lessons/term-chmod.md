---
title: File Permissions and Executables
kind: theory_practice
xp: 10
---
=== theory
POSIX permissions control read (`4`), write (`2`), and execute (`1`) access for **owner**, **group**, and **others**:
- `chmod 755 script.sh` (or `chmod +x script.sh`) makes a script executable (`rwxr-xr-x`).
- `chmod 600 secrets.key` restricts a file to owner read/write only (`rw-------`).
- Running `./script.sh` fails with `Permission denied` (exit code `126`) unless execute permission is set.
=== task
1. Make `bin/deploy.sh` executable (`755`).
2. Restrict `secrets.key` to owner read/write only (`600`).
3. Execute `./bin/deploy.sh`.
=== hint
Use `chmod 755 bin/deploy.sh` (or `chmod +x bin/deploy.sh`), `chmod 600 secrets.key`, and `./bin/deploy.sh`.
=== setup
==> bin/deploy.sh <==
echo "Deploying v1"
==> secrets.key <==
super-secret
==> .cq-setup.sh <==
chmod 644 bin/deploy.sh
=== starter
#!/usr/bin/env bash
# Fix permissions on bin/deploy.sh and secrets.key, then run ./bin/deploy.sh
./bin/deploy.sh
=== solution
#!/usr/bin/env bash
chmod 755 bin/deploy.sh
chmod 600 secrets.key
./bin/deploy.sh
=== tests
output | Runs deploy.sh after chmod | Deploying v1
expr | bin/deploy.sh is executable (755) | $perms("bin/deploy.sh") === "755"
expr | secrets.key has 600 permissions | $perms("secrets.key") === "600"
exitcode | Exits 0 | 0
