---
title: Reading a Compose Stack Definition
kind: theory_practice
xp: 10
---
=== theory
When debugging an unfamiliar `compose.yaml`, trace each service against the top-level `networks:` and `volumes:` sections and verify required `environment:` variables are passed to every dependent service.
=== task
Read `compose.yaml` and wire the two missing pieces:
1. Attach service `worker` to network `appnet` (currently only `db` and `api` are on `appnet`).
2. Add `DATABASE_URL: postgres://db:5432/app` under `api`'s `environment:`.
=== hint
Add `networks:` -> `- appnet` under `worker:`, and add `DATABASE_URL: postgres://db:5432/app` under `api.environment`.
=== starter
==> compose.yaml <==
services:
  db:
    image: postgres:16-alpine
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks:
      - appnet
  api:
    image: node:20-alpine
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      # Add DATABASE_URL: postgres://db:5432/app
    networks:
      - appnet
  worker:
    image: node:20-alpine
    environment:
      NODE_ENV: production
    # Attach worker to appnet

volumes:
  pgdata: {}

networks:
  appnet: {}
=== solution
==> compose.yaml <==
services:
  db:
    image: postgres:16-alpine
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks:
      - appnet
  api:
    image: node:20-alpine
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      DATABASE_URL: postgres://db:5432/app
    networks:
      - appnet
  worker:
    image: node:20-alpine
    environment:
      NODE_ENV: production
    networks:
      - appnet

volumes:
  pgdata: {}

networks:
  appnet: {}
=== tests
expr | Wires worker onto appnet | $container("worker")?.networks.includes("appnet")
expr | Injects DATABASE_URL into api environment | $container("api")?.env?.DATABASE_URL === "postgres://db:5432/app"
expr | Keeps db volume pgdata mounted | $container("db")?.mounts.includes("pgdata:/var/lib/postgresql/data")
