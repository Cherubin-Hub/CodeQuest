---
title: Listing, Logs and Executing Commands
kind: theory_practice
xp: 10
---
=== theory
Once a container is running in the background, three commands let you observe and interact with it:
- `docker ps`: lists active containers (`-a` shows stopped ones too).
- `docker logs <name>`: prints stdout/stderr logs emitted by the container.
- `docker exec <name> <cmd>`: runs a one-off command inside a running container (for example `docker exec worker env`).
=== task
A container named `worker` is already running. In `commands.sh`:
1. List running containers with `docker ps`.
2. Print logs from `worker` with `docker logs worker`.
3. Inspect its runtime environment by executing `env` inside `worker` (`docker exec worker env`).
=== hint
Run the three commands on separate lines: `docker ps`, `docker logs worker`, and `docker exec worker env`.
=== setup
docker run -d --name worker -e JOB_MODE=fast -e QUEUE=emails alpine:3.20
=== starter
==> commands.sh <==
# List running containers, view worker logs, and inspect worker's env
=== solution
==> commands.sh <==
docker ps
docker logs worker
docker exec worker env
=== tests
includes | Prints running worker in docker ps output | worker
includes | Prints worker startup log | [worker] started from alpine:3.20
includes | Prints environment variables from docker exec | JOB_MODE=fast
includes | Includes QUEUE=emails from docker exec | QUEUE=emails
exitcode | Exits cleanly with 0 | 0
