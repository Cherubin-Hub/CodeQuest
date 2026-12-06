---
title: Restart Policies and Inspecting Metadata
kind: theory_practice
xp: 10
---
=== theory
In production, containers should recover automatically from crashes or daemon restarts, and you need deep inspection tools to verify their runtime settings:
- `--restart unless-stopped` restarts a container automatically unless you explicitly ran `docker stop`.
- `docker inspect <name>` outputs full JSON configuration (image, ports, env, restart policy, mounts, networks).
- `docker ps -a` shows both active and exited containers.
=== task
In `commands.sh`:
1. Run a detached container named `edge` from `nginx:alpine` with `--restart unless-stopped` and `-p 80:80`.
2. Inspect `edge` using `docker inspect edge`.
3. Run `docker ps -a` to confirm both `edge` and the pre-existing stopped container `cache` appear.
=== hint
Use `docker run -d --name edge --restart unless-stopped -p 80:80 nginx:alpine`, then `docker inspect edge` and `docker ps -a`.
=== setup
docker run -d --name cache redis:7
docker stop cache
=== starter
==> commands.sh <==
# Run edge with --restart unless-stopped on 80:80, inspect edge, and run docker ps -a
=== solution
==> commands.sh <==
docker run -d --name edge --restart unless-stopped -p 80:80 nginx:alpine
docker inspect edge
docker ps -a
=== tests
expr | edge runs with restart policy unless-stopped and port 80:80 | $container("edge")?.running === true && $container("edge")?.restart === "unless-stopped" && $container("edge")?.ports.includes("80:80")
includes | Prints JSON metadata from docker inspect | "unless-stopped"
includes | Lists stopped cache container in docker ps -a | Exited (0)
exitcode | Exits with 0 | 0
