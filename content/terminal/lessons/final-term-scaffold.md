---
title: Challenge: Project Scaffold Builder
kind: mastery
xp: 25
gems: 5
---
=== theory
Automate repetitive directory scaffolding with a shell function, a `for` loop, file generation, `chmod`, and symlinks.
=== task
1. Define `make_module()` taking `$1` into `local mod="$1"`:
   - Create `app/$mod` using `mkdir -p`.
   - Write `"# $mod module"` to `"app/$mod/README.md"`.
   - Write `"echo \"Module $mod ready\""` to `"app/$mod/run.sh"` and set permissions to `755`.
2. Loop `for mod in auth api worker; do make_module "$mod"; done`.
3. Create symlink `app/default` pointing to `api` (`ln -s api app/default`).
4. Enter `app/default` in a subshell and run `./run.sh`: `( cd app/default && ./run.sh )`.
=== hint
Remember `ln -s api app/default` resolves `api` relative to `app/`, pointing directly to `app/api`!
=== starter
#!/usr/bin/env bash
# Define make_module(), scaffold auth/api/worker, link app/default -> api, and run ./run.sh inside app/default
=== solution
#!/usr/bin/env bash
make_module() {
  local mod="$1"
  mkdir -p "app/$mod"
  echo "# $mod module" > "app/$mod/README.md"
  echo "echo \"Module $mod ready\"" > "app/$mod/run.sh"
  chmod 755 "app/$mod/run.sh"
}

for mod in auth api worker; do
  make_module "$mod"
done

ln -s api app/default
( cd app/default && ./run.sh )
=== tests
expr | Creates all 3 module directories and READMEs | $isDir("/workspace/app/auth") && $isDir("/workspace/app/api") && $isDir("/workspace/app/worker") && $file("/workspace/app/api/README.md") === "# api module\n"
expr | Sets 755 permissions on every run.sh | $perms("/workspace/app/auth/run.sh") === "755" && $perms("/workspace/app/api/run.sh") === "755" && $perms("/workspace/app/worker/run.sh") === "755"
output | Runs default module via symlink | Module api ready
