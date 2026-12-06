---
title: Challenge: Full-Stack Compose Blueprint
kind: mastery
xp: 25
gems: 5
---
=== theory
Design a complete Compose stack combining a custom-built `api` service (`Dockerfile`), a stateful `postgres` database, named storage, an isolated network, health checks, and dependency ordering.
=== task
Complete `compose.yaml` and `Dockerfile`:
1. `Dockerfile`:
   - `FROM node:20-alpine`
   - `WORKDIR /app`
   - `COPY package.json .`, `RUN npm ci --omit=dev`, `COPY src src`
   - `EXPOSE 3000`
   - `CMD ["node", "src/server.js"]`
2. `compose.yaml`:
   - Service `postgres`: `image: postgres:16-alpine`, `environment: { POSTGRES_DB: appdb }`, `volumes: ["dbdata:/var/lib/postgresql/data"]`, `networks: ["backend"]`, `restart: unless-stopped`, `healthcheck:` (`test: ["CMD-SHELL", "pg_isready -U postgres"]`, `interval: 10s`, `timeout: 5s`, `retries: 5`).
   - Service `api`: `build: .`, `ports: ["3000:3000"]`, `environment: { NODE_ENV: production, DB_HOST: postgres }`, `networks: ["backend"]`, `depends_on: { postgres: { condition: service_healthy } }`, `restart: unless-stopped`.
   - Top-level `volumes: { dbdata: {} }` and `networks: { backend: {} }`.
=== hint
Make sure both `postgres` and `api` list `backend` under `networks:`, and `api` uses `depends_on: postgres: condition: service_healthy`.
=== setup
==> package.json <==
{"name":"fullstack-api"}
==> src/server.js <==
console.log("api");
=== starter
==> compose.yaml <==
services:
  postgres:
    image: postgres:16-alpine
    # Add environment, volume dbdata, network backend, restart, and healthcheck

  api:
    # Build from ., expose 3000:3000, set environment, network backend, depends_on postgres, restart

# Declare top-level volumes and networks

==> Dockerfile <==
FROM node:20-alpine
WORKDIR /app
# Copy package.json, install prod deps, copy src, EXPOSE 3000, CMD ["node", "src/server.js"]
=== solution
==> compose.yaml <==
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: appdb
    volumes:
      - dbdata:/var/lib/postgresql/data
    networks:
      - backend
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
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
    networks:
      - backend
    depends_on:
      postgres:
        condition: service_healthy
    restart: unless-stopped

volumes:
  dbdata: {}

networks:
  backend: {}

==> Dockerfile <==
FROM node:20-alpine
WORKDIR /app
COPY package.json .
RUN npm ci --omit=dev
COPY src src
EXPOSE 3000
CMD ["node", "src/server.js"]
=== tests
expr | Builds api image and runs api on 3000:3000 | $image("api:latest")?.expose.includes("3000") && $container("api")?.running === true && $container("api")?.ports.includes("3000:3000")
expr | Configures postgres with dbdata volume, POSTGRES_DB, and healthcheck | $volume("dbdata") !== null && $container("postgres")?.mounts.includes("dbdata:/var/lib/postgresql/data") && $container("postgres")?.env?.POSTGRES_DB === "appdb" && !!$compose()?.services?.postgres?.healthcheck
expr | Connects both services to backend and gates api on postgres health | $network("backend") !== null && $container("api")?.networks.includes("backend") && $container("postgres")?.networks.includes("backend") && $compose()?.services?.api?.depends_on?.postgres?.condition === "service_healthy"
