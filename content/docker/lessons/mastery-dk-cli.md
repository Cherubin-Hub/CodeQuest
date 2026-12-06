---
title: Challenge: Build, Tag and Ship With the CLI
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine image targeting (`--target`, `--build-arg`), tagging, container launching, and runtime verification in one clean release script.
=== task
The workspace contains a multi-stage `Dockerfile` (with `builder` and `runtime` stages) and `server.js`. Write `commands.sh` to:
1. Build target `runtime` with `--build-arg PORT=8000` and tag `-t svc-api:1.0`.
2. Tag `svc-api:1.0` as `svc-api:prod`.
3. Start a detached container named `svc` from `svc-api:prod` mapping `-p 8000:8000` and `-e NODE_ENV=production`.
4. Verify `svc` environment with `docker exec svc env` and list running containers with `docker ps`.
=== hint
Use `docker build --target runtime --build-arg PORT=8000 -t svc-api:1.0 .` first, then `docker tag`, `docker run`, `docker exec`, and `docker ps`.
=== setup
==> Dockerfile <==
FROM node:20-alpine AS builder
WORKDIR /app
COPY server.js .

FROM node:20-alpine AS runtime
ARG PORT=3000
ENV APP_PORT=$PORT
WORKDIR /app
COPY --from=builder /app/server.js .
EXPOSE $APP_PORT
CMD ["node", "server.js"]
==> server.js <==
console.log("svc");
=== starter
==> commands.sh <==
# Build target runtime with PORT=8000 as svc-api:1.0, tag as svc-api:prod, run svc, exec env, and ps
=== solution
==> commands.sh <==
docker build --target runtime --build-arg PORT=8000 -t svc-api:1.0 .
docker tag svc-api:1.0 svc-api:prod
docker run -d --name svc -p 8000:8000 -e NODE_ENV=production svc-api:prod
docker exec svc env
docker ps
=== tests
expr | Built runtime image with APP_PORT=8000 | $image("svc-api:1.0")?.env?.APP_PORT === "8000" && $image("svc-api:prod")?.id === $image("svc-api:1.0")?.id
expr | Container svc is running on 8000:8000 with NODE_ENV=production | $container("svc")?.running === true && $container("svc")?.ports.includes("8000:8000") && $container("svc")?.env?.NODE_ENV === "production"
includes | Prints NODE_ENV=production from docker exec | NODE_ENV=production
includes | Lists svc in docker ps | svc
