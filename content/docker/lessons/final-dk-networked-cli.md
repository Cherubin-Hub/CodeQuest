---
title: Challenge: Networked CLI Deployment
kind: mastery
xp: 25
gems: 5
---
=== theory
Automate a full multi-container deployment using only the Docker CLI: provision isolated networking and persistent storage, build and tag a targeted image, launch services with restart policies, and run post-deploy diagnostics.
=== task
Write `commands.sh` to orchestrate the workspace `Dockerfile`:
1. Create custom bridge network `prod-net` and named volume `cache-vol`.
2. Build target `runtime` with `--build-arg APP_TIER=production` and tag `-t gateway:2.0`, then tag `gateway:2.0` as `gateway:latest`.
3. Launch `redis` (`redis:7-alpine`) detached on `--network prod-net`, mounting `-v cache-vol:/data`, with `--restart unless-stopped`.
4. Launch `gateway` (`gateway:latest`) detached on `--network prod-net`, mapping `-p 8443:3000`, setting `-e REDIS_HOST=redis`, with `--restart unless-stopped`.
5. Verify with `docker exec gateway env`, `docker logs gateway`, `docker inspect gateway`, and `docker ps`.
=== hint
Create `prod-net` and `cache-vol` before calling `docker run`, and tag `gateway:2.0` as `gateway:latest` before launching `gateway`.
=== setup
==> Dockerfile <==
FROM node:20-alpine AS builder
WORKDIR /app
COPY app.js .

FROM node:20-alpine AS runtime
ARG APP_TIER=dev
ENV TIER=$APP_TIER
WORKDIR /app
COPY --from=builder /app/app.js .
EXPOSE 3000
CMD ["node", "app.js"]
==> app.js <==
console.log("gateway");
=== starter
==> commands.sh <==
# Create prod-net and cache-vol, build & tag gateway, launch redis and gateway, and inspect/ps
=== solution
==> commands.sh <==
docker network create prod-net
docker volume create cache-vol
docker build --target runtime --build-arg APP_TIER=production -t gateway:2.0 .
docker tag gateway:2.0 gateway:latest
docker run -d --name redis --network prod-net -v cache-vol:/data --restart unless-stopped redis:7-alpine
docker run -d --name gateway --network prod-net -p 8443:3000 -e REDIS_HOST=redis --restart unless-stopped gateway:latest
docker exec gateway env
docker logs gateway
docker inspect gateway
docker ps
=== tests
expr | Provisions prod-net and cache-vol | $network("prod-net") !== null && $volume("cache-vol") !== null
expr | Builds gateway:2.0 with TIER=production and tags gateway:latest | $image("gateway:2.0")?.env?.TIER === "production" && $image("gateway:latest")?.id === $image("gateway:2.0")?.id
expr | Runs redis on prod-net with cache-vol and unless-stopped | $container("redis")?.running === true && $container("redis")?.networks.includes("prod-net") && $container("redis")?.mounts.includes("cache-vol:/data") && $container("redis")?.restart === "unless-stopped"
expr | Runs gateway on prod-net with 8443:3000 and REDIS_HOST=redis | $container("gateway")?.running === true && $container("gateway")?.networks.includes("prod-net") && $container("gateway")?.ports.includes("8443:3000") && $container("gateway")?.env?.REDIS_HOST === "redis"
includes | Verifies REDIS_HOST=redis in exec output | REDIS_HOST=redis
