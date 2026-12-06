---
title: Container and Image Lifecycle
kind: theory_practice
xp: 10
---
=== theory
You control container state and clean up unused artifacts with lifecycle commands:
- `docker stop <name>` gracefully stops a running container (`docker start` starts a stopped one, `docker restart` restarts it).
- `docker rm <name>` deletes a container.
- `docker rmi <image>` untags/removes an image.
- `docker ps -a` shows both running and exited containers.
=== task
Two containers (`legacy` using `old-app:1.0` and `api` using `new-app:2.0`) are already running. In `commands.sh`:
1. Stop `legacy` (`docker stop legacy`) and remove it (`docker rm legacy`).
2. Remove the old image `old-app:1.0` (`docker rmi old-app:1.0`).
3. Restart `api` (`docker restart api`).
4. List all containers with `docker ps -a`.
=== hint
Stop `legacy` before `docker rm legacy`, remove `old-app:1.0` with `docker rmi old-app:1.0`, then `docker restart api` and `docker ps -a`.
=== setup
==> .cq-setup.sh <==
docker build -t old-app:1.0 -f Dockerfile.old .
docker build -t new-app:2.0 -f Dockerfile.new .
docker run -d --name legacy old-app:1.0
docker run -d --name api new-app:2.0
==> Dockerfile.old <==
FROM alpine:3.20
==> Dockerfile.new <==
FROM alpine:3.20
=== starter
==> commands.sh <==
# Stop and remove legacy, remove old-app:1.0, restart api, and list all containers
=== solution
==> commands.sh <==
docker stop legacy
docker rm legacy
docker rmi old-app:1.0
docker restart api
docker ps -a
=== tests
expr | Removes container legacy | $container("legacy") === null
expr | Removes image old-app:1.0 | $image("old-app:1.0") === null
expr | Keeps api running after restart | $container("api")?.running === true
includes | Shows api in docker ps -a output | api
exitcode | Exits with 0 | 0
