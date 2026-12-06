---
title: Custom Container Networks
kind: theory_practice
xp: 10
---
=== theory
Containers on the default `bridge` network cannot resolve each other by name, whereas containers on a **user-defined bridge network** get automatic DNS resolution by container name:
- `docker network create backend-net` creates a bridge network.
- `docker run -d --name cache --network backend-net redis:7` launches a container directly onto `backend-net`.
- `docker network connect backend-net api` attaches an already-running container to `backend-net`.
- `docker network ls` lists networks.
=== task
Wire `cache` and `api` together on a custom network in `commands.sh`:
1. Create network `backend-net`.
2. Run detached container `cache` (`redis:7`) attached to `--network backend-net`.
3. Run detached container `api` (`app:1.0`) on the default network, then attach it with `docker network connect backend-net api`.
4. List networks with `docker network ls`.
=== hint
Note the argument order for `docker network connect` is `<network> <container>`: `docker network connect backend-net api`.
=== setup
==> .cq-setup.sh <==
docker build -t app:1.0 .
==> Dockerfile <==
FROM node:20-alpine
=== starter
==> commands.sh <==
# Create backend-net, run cache on backend-net, run api, connect api to backend-net, and list networks
=== solution
==> commands.sh <==
docker network create backend-net
docker run -d --name cache --network backend-net redis:7
docker run -d --name api app:1.0
docker network connect backend-net api
docker network ls
=== tests
expr | Creates bridge network backend-net | $network("backend-net")?.driver === "bridge"
expr | Runs cache on backend-net | $container("cache")?.networks.includes("backend-net")
expr | Connects api to backend-net | $container("api")?.networks.includes("backend-net")
includes | Lists backend-net in docker network ls | backend-net
exitcode | Exits with 0 | 0
