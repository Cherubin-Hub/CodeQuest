---
title: Reading a Container Release Script
kind: theory_practice
xp: 10
---
=== theory
Deployment scripts (`commands.sh`) coordinate `docker build` flags (`--target`, `--build-arg`, `-t`) with `docker run` flags (`-d`, `--name`, `-p`). Reading the `Dockerfile` alongside `commands.sh` reveals mismatched build args or missing published ports.
=== task
Read the workspace `Dockerfile` and `commands.sh`, then update `commands.sh`:
1. Pass `--target runtime` and `--build-arg APP_ENV=production` when building `api:v1`.
2. Add `-p 8080:3000` to `docker run` so host port `8080` maps to container port `3000`.
=== hint
Update line 1 to `docker build --target runtime --build-arg APP_ENV=production -t api:v1 .` and line 2 to `docker run -d --name api -p 8080:3000 api:v1`.
=== setup
==> Dockerfile <==
FROM node:20-alpine AS builder
WORKDIR /app
COPY index.js .

FROM node:20-alpine AS runtime
ARG APP_ENV=dev
ENV NODE_ENV=$APP_ENV
WORKDIR /app
COPY --from=builder /app/index.js .
EXPOSE 3000
CMD ["node", "index.js"]
==> index.js <==
console.log("api");
=== starter
==> commands.sh <==
docker build -t api:v1 .
docker run -d --name api api:v1
docker ps
=== solution
==> commands.sh <==
docker build --target runtime --build-arg APP_ENV=production -t api:v1 .
docker run -d --name api -p 8080:3000 api:v1
docker ps
=== tests
expr | Builds runtime stage with APP_ENV=production | $image("api:v1")?.env?.NODE_ENV === "production" && $image("api:v1")?.stageName === "runtime"
expr | Publishes 8080:3000 on api container | $container("api")?.running === true && $container("api")?.ports.includes("8080:3000")
includes | Lists api in docker ps output | api
