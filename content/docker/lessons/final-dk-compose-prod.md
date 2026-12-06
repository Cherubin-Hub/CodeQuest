---
title: Challenge: Production Compose Architecture
kind: mastery
xp: 25
gems: 5
---
=== theory
Real microservice backends combine an HTTP `api`, a background `worker`, a `postgres` database, and a `redis` broker in one `compose.yaml`—wired over a private network with health checks, dependency ordering, and hardened Docker builds.
=== task
Create `compose.yaml`, `Dockerfile`, and `.dockerignore`:
1. `.dockerignore`: exclude `node_modules`, `.env`, and `*.log`.
2. `Dockerfile`: `FROM node:20-alpine`, `WORKDIR /app`, `COPY package.json .`, `RUN npm ci --omit=dev`, `COPY src src`, create/switch to non-root `USER app`, `EXPOSE 3000`, `CMD ["node", "src/api.js"]`.
3. `compose.yaml`:
   - `postgres`: `image: postgres:16-alpine`, `volumes: ["pgdata:/var/lib/postgresql/data"]`, `networks: ["core"]`, `restart: unless-stopped`, `healthcheck:` (`test: ["CMD-SHELL", "pg_isready -U postgres"]`, `interval: 10s`, `timeout: 5s`, `retries: 5`).
   - `redis`: `image: redis:7-alpine`, `networks: ["core"]`, `restart: unless-stopped`, `healthcheck:` (`test: ["CMD", "redis-cli", "ping"]`, `interval: 10s`, `timeout: 5s`, `retries: 5`).
   - `api`: `build: .`, `ports: ["3000:3000"]`, `environment: { NODE_ENV: production, DB_HOST: postgres, REDIS_HOST: redis }`, `networks: ["core"]`, `depends_on:` waiting on `postgres` (`service_healthy`) and `redis` (`service_healthy`), `restart: unless-stopped`.
   - `worker`: `build: .`, `environment: { NODE_ENV: production, REDIS_HOST: redis }`, `networks: ["core"]`, `depends_on:` waiting on `redis` (`service_healthy`), `restart: unless-stopped`.
   - Top-level `volumes: { pgdata: {} }` and `networks: { core: {} }`.
=== hint
Both `api` and `worker` share `build: .`, and `api` lists both `postgres` and `redis` with `condition: service_healthy` under `depends_on:`.
=== setup
==> package.json <==
{"name":"prod-stack"}
==> src/api.js <==
console.log("api");
==> src/worker.js <==
console.log("worker");
==> .env <==
SECRET=hidden
==> app.log <==
boot
==> node_modules/dep/index.js <==
module.exports = {};
=== starter
==> compose.yaml <==
services:
  # Define postgres, redis, api, and worker services, plus top-level volumes and networks

==> Dockerfile <==
FROM node:20-alpine
WORKDIR /app
# Install deps, copy src, switch to non-root USER app, EXPOSE 3000, CMD

==> .dockerignore <==
# Exclude node_modules, .env, *.log
=== solution
==> compose.yaml <==
services:
  postgres:
    image: postgres:16-alpine
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks:
      - core
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5
  redis:
    image: redis:7-alpine
    networks:
      - core
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      DB_HOST: postgres
      REDIS_HOST: redis
    networks:
      - core
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    restart: unless-stopped
  worker:
    build: .
    environment:
      NODE_ENV: production
      REDIS_HOST: redis
    networks:
      - core
    depends_on:
      redis:
        condition: service_healthy
    restart: unless-stopped

volumes:
  pgdata: {}

networks:
  core: {}

==> Dockerfile <==
FROM node:20-alpine
WORKDIR /app
COPY package.json .
RUN npm ci --omit=dev
COPY src src
RUN addgroup -S app && adduser -S app -G app
USER app
EXPOSE 3000
CMD ["node", "src/api.js"]

==> .dockerignore <==
node_modules
.env
*.log
=== tests
expr | Hardens Dockerfile with non-root app user and clean context | $image("api:latest")?.user === "app" && !$image("api:latest")?.copiedFiles.some(f => f === ".env" || f === "app.log")
expr | Provisions core network and pgdata volume | $network("core") !== null && $volume("pgdata") !== null
expr | Starts all 4 services on core network with restart policies | ["postgres", "redis", "api", "worker"].every(s => $container(s)?.running === true && $container(s)?.networks.includes("core") && $container(s)?.restart === "unless-stopped")
expr | Gates api on postgres & redis healthchecks and worker on redis healthcheck | $compose()?.services?.api?.depends_on?.postgres?.condition === "service_healthy" && $compose()?.services?.api?.depends_on?.redis?.condition === "service_healthy" && $compose()?.services?.worker?.depends_on?.redis?.condition === "service_healthy"
