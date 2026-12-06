---
title: Final Project: Containerized Microservice Stack
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **Docker Fundamentals** into a production-ready **Containerized Microservice Stack** across four files:
- `.dockerignore`: keeps `node_modules`, `.git`, `.env`, and `*.log` out of the build context.
- `Dockerfile`: multi-stage `builder` → `runtime` Node/TypeScript build with layer-cached `package*.json` install, `ARG`/`ENV`, `LABEL`, non-root `USER`, `EXPOSE 8080`, `HEALTHCHECK`, and exec-form `CMD`.
- `compose.yaml`: orchestrates `db` (`postgres:16-alpine` with named volume `dbdata` and `healthcheck`) and `api` (built from `Dockerfile` target `runtime` with `depends_on`, `ports`, `environment`, `restart: unless-stopped`) on isolated network `micro-net`.
- `commands.sh`: builds and tags `micro-api:1.0` / `micro-api:latest`, validates `docker compose config`, launches `docker compose up -d`, and verifies status, logs, and environment.
=== task
Complete all four project files:
1. `.dockerignore`: exclude `node_modules`, `.git`, `.env`, and `*.log`.
2. `Dockerfile`:
   - Stage 1 (`FROM node:20-alpine AS builder`): `WORKDIR /app`, `COPY package*.json ./`, `RUN npm ci`, `COPY src src`, `RUN npm run build`.
   - Stage 2 (`FROM node:20-alpine AS runtime`): `ARG APP_ENV=production`, `ENV NODE_ENV=$APP_ENV PORT=8080`, `LABEL service="microservice-api" tier="backend"`, `WORKDIR /app`, `COPY --from=builder /app/dist ./dist`, `COPY package*.json ./`, `RUN npm ci --omit=dev`, create/switch to non-root `USER appuser` (`RUN addgroup -S appuser && adduser -S appuser -G appuser`), `EXPOSE 8080`, `HEALTHCHECK --interval=20s --timeout=5s CMD wget -qO- http://localhost:8080/health || exit 1`, `CMD ["node", "dist/index.js"]`.
3. `compose.yaml`:
   - Top-level `volumes: { dbdata: {} }` and `networks: { micro-net: {} }`.
   - `db`: `image: postgres:16-alpine`, `environment: { POSTGRES_DB: microdb, POSTGRES_USER: app }`, `volumes: ["dbdata:/var/lib/postgresql/data"]`, `networks: ["micro-net"]`, `restart: unless-stopped`, `healthcheck:` (`test: ["CMD-SHELL", "pg_isready -U app"]`, `interval: 10s`, `timeout: 5s`, `retries: 5`).
   - `api`: `build:` (`context: .`, `dockerfile: Dockerfile`, `target: runtime`, `args: { APP_ENV: production }`), `ports: ["8080:8080"]`, `environment: { NODE_ENV: production, DB_HOST: db, LOG_LEVEL: info }`, `networks: ["micro-net"]`, `depends_on: { db: { condition: service_healthy } }`, `restart: unless-stopped`.
4. `commands.sh`:
   - `docker build --target runtime --build-arg APP_ENV=production -t micro-api:1.0 .`
   - `docker tag micro-api:1.0 micro-api:latest`
   - `docker compose config`
   - `docker compose up -d`
   - `docker compose ps`
   - `docker logs api`
   - `docker exec api env`
=== hint
Remember that when `commands.sh` is present, it controls execution—so make sure `commands.sh` explicitly runs `docker compose up -d` after `docker compose config`!
=== setup
==> package.json <==
{"name":"microservice-api","version":"1.0.0"}
==> package-lock.json <==
{"lockfileVersion":3}
==> src/index.ts <==
console.log("Microservice API");
==> .env <==
DB_PASSWORD=topsecret
==> debug.log <==
local debug
==> node_modules/pkg/index.js <==
module.exports = {};
==> .git/HEAD <==
ref: refs/heads/main
=== starter
==> Dockerfile <==
# Stage 1: builder (node:20-alpine AS builder)

# Stage 2: runtime (node:20-alpine AS runtime)

==> .dockerignore <==
# Ignore node_modules, .git, .env, *.log

==> compose.yaml <==
services:
  # Define db and api services

# Declare dbdata volume and micro-net network

==> commands.sh <==
# Build & tag micro-api, validate & launch compose stack, and verify ps/logs/env
=== solution
==> Dockerfile <==
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY src src
RUN npm run build

FROM node:20-alpine AS runtime
ARG APP_ENV=production
ENV NODE_ENV=$APP_ENV PORT=8080
LABEL service="microservice-api" tier="backend"
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY package*.json ./
RUN npm ci --omit=dev
RUN addgroup -S appuser && adduser -S appuser -G appuser
USER appuser
EXPOSE 8080
HEALTHCHECK --interval=20s --timeout=5s CMD wget -qO- http://localhost:8080/health || exit 1
CMD ["node", "dist/index.js"]

==> .dockerignore <==
node_modules
.git
.env
*.log

==> compose.yaml <==
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: microdb
      POSTGRES_USER: app
    volumes:
      - dbdata:/var/lib/postgresql/data
    networks:
      - micro-net
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 10s
      timeout: 5s
      retries: 5
  api:
    build:
      context: .
      dockerfile: Dockerfile
      target: runtime
      args:
        APP_ENV: production
    ports:
      - "8080:8080"
    environment:
      NODE_ENV: production
      DB_HOST: db
      LOG_LEVEL: info
    networks:
      - micro-net
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped

volumes:
  dbdata: {}

networks:
  micro-net: {}

==> commands.sh <==
docker build --target runtime --build-arg APP_ENV=production -t micro-api:1.0 .
docker tag micro-api:1.0 micro-api:latest
docker compose config
docker compose up -d
docker compose ps
docker logs api
docker exec api env
=== tests
expr | Multi-stage Dockerfile builds lean non-root runtime image with HEALTHCHECK | $image("micro-api:1.0")?.stagesCount === 2 && $image("micro-api:1.0")?.user === "appuser" && $image("micro-api:1.0")?.expose.includes("8080") && !!$image("micro-api:1.0")?.healthcheck && $image("micro-api:latest")?.id === $image("micro-api:1.0")?.id
expr | Excludes secrets and build noise via .dockerignore | $image("micro-api:1.0")?.copiedFiles.includes("/app/dist") && !$image("micro-api:1.0")?.copiedFiles.some(f => f === ".env" || f === "debug.log" || f.startsWith("node_modules") || f.startsWith(".git"))
expr | Compose provisions dbdata volume, micro-net network, and db healthcheck dependency | $volume("dbdata") !== null && $network("micro-net") !== null && $compose()?.services?.api?.depends_on?.db?.condition === "service_healthy"
expr | Both db and api containers are running on micro-net with correct ports and env | $container("db")?.running === true && $container("db")?.mounts.includes("dbdata:/var/lib/postgresql/data") && $container("api")?.running === true && $container("api")?.ports.includes("8080:8080") && $container("api")?.env?.DB_HOST === "db" && $container("api")?.networks.includes("micro-net")
includes | Logs and exec confirm live api environment | DB_HOST=db
