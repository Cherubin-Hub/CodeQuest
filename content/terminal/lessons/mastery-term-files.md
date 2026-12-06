---
title: Challenge: Release Folder Setup
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine directory creation, copying, permission hardening, symlinks, and script execution to prepare a release directory.
=== task
1. Create `releases/v1` with `mkdir -p`.
2. Copy `template/config.env` and `template/run.sh` into `releases/v1/`.
3. Set `releases/v1/run.sh` permissions to `755` and `releases/v1/config.env` permissions to `600`.
4. Create a symlink `latest` pointing to `releases/v1`.
5. List `releases/v1` with `ls`, then `cd latest` and run `APP_ENV=prod ./run.sh`.
=== hint
Copy both files into `releases/v1/`, apply `chmod 755` and `chmod 600`, link `ln -s releases/v1 latest`, then run `ls releases/v1`, `cd latest`, and `APP_ENV=prod ./run.sh`.
=== setup
==> template/config.env <==
APP_ENV=prod
==> template/run.sh <==
echo "Running $APP_ENV"
==> .cq-setup.sh <==
chmod 644 template/run.sh
=== starter
#!/usr/bin/env bash
# Prepare releases/v1 from template/, harden permissions, link latest, cd into latest, and run ./run.sh
=== solution
#!/usr/bin/env bash
mkdir -p releases/v1
cp template/config.env template/run.sh releases/v1/
chmod 755 releases/v1/run.sh
chmod 600 releases/v1/config.env
ln -s releases/v1 latest
ls releases/v1
cd latest
APP_ENV=prod ./run.sh
=== tests
expr | Sets 755 on run.sh and 600 on config.env | $perms("/workspace/releases/v1/run.sh") === "755" && $perms("/workspace/releases/v1/config.env") === "600"
expr | Creates latest symlink to releases/v1 | $exists("/workspace/latest") && $cwd() === "/workspace/releases/v1"
output | Lists release files and runs latest/run.sh | config.env\nrun.sh\nRunning prod
