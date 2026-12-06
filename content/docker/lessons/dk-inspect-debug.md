---
title: Diagnosing Stopped and Isolated Containers
kind: theory_practice
xp: 10
---
=== theory
When a container fails or cannot reach another service, inspect its state systematically:
1. `docker ps -a` shows stopped/exited containers alongside running ones.
2. `docker logs <name>` reveals startup messages or errors.
3. `docker start <name>` brings a stopped container back up.
4. `docker network connect <net> <name>` attaches an isolated container to the right bridge network.
5. `docker inspect <name>` confirms networks, ports, and environment variables.
=== task
Two containers exist in the workspace: `broken-api` (stopped) and `api-live` (running on default `bridge`, disconnected from `internal-net`). Write `commands.sh` to diagnose and fix both:
1. Run `docker ps -a` and `docker logs broken-api`.
2. Restart the stopped container with `docker start broken-api`.
3. Connect `api-live` to `internal-net` (`docker network connect internal-net api-live`).
4. Inspect `api-live` with `docker inspect api-live`.
=== hint
Remember `docker network connect` takes `<network>` first and `<container>` second: `docker network connect internal-net api-live`.
=== setup
==> .cq-setup.sh <==
docker network create internal-net
docker build -t api:1.0 .
docker run -d --name db --network internal-net postgres:16-alpine
docker run -d --name broken-api -e PORT=9000 api:1.0
docker stop broken-api
docker run -d --name api-live -p 3000:3000 api:1.0
==> Dockerfile <==
FROM node:20-alpine
=== starter
==> commands.sh <==
# Diagnose broken-api (ps -a, logs), start it, connect api-live to internal-net, and inspect api-live
=== solution
==> commands.sh <==
docker ps -a
docker logs broken-api
docker start broken-api
docker network connect internal-net api-live
docker inspect api-live
=== tests
expr | Restarts broken-api so it is running | $container("broken-api")?.running === true
expr | Connects api-live to internal-net | $container("api-live")?.networks.includes("internal-net")
includes | Prints exited status before starting broken-api | Exited (0)
includes | Prints broken-api logs | [broken-api] started from api:1.0
includes | Inspects api-live showing internal-net | "internal-net"
