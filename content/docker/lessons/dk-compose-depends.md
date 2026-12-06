---
title: Startup Order With depends_on and Healthchecks
kind: theory_practice
xp: 10
---
=== theory
A database container starting up is not immediately ready for queries. Compose lets you define a `healthcheck:` on `db` and gate `api` startup with `depends_on:` + `condition: service_healthy`:

```yaml
services:
  db:
    image: postgres:16-alpine
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5
  api:
    image: node:20-alpine
    restart: on-failure
    depends_on:
      db:
        condition: service_healthy
```
=== task
Update `compose.yaml` so `api` waits for a healthy `db`:
1. On `db`: set `restart: unless-stopped` and add `healthcheck:` with `test: ["CMD-SHELL", "pg_isready -U postgres"]`, `interval: 10s`, `timeout: 5s`, `retries: 5`.
2. On `api`: set `restart: on-failure` and `depends_on:` requiring `db` with `condition: service_healthy`.
=== hint
Nest `db:` under `depends_on:` and `condition: service_healthy` under `db:`.
=== starter
==> compose.yaml <==
services:
  db:
    image: postgres:16-alpine
    # Add restart: unless-stopped and healthcheck

  api:
    image: node:20-alpine
    # Add restart: on-failure and depends_on db (service_healthy)
=== solution
==> compose.yaml <==
services:
  db:
    image: postgres:16-alpine
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5
  api:
    image: node:20-alpine
    restart: on-failure
    depends_on:
      db:
        condition: service_healthy
=== tests
expr | Configures db healthcheck and restart policy | $compose()?.services?.db?.healthcheck?.retries === 5 && $container("db")?.restart === "unless-stopped"
expr | Configures api depends_on db condition service_healthy | $compose()?.services?.api?.depends_on?.db?.condition === "service_healthy"
expr | Configures api restart on-failure | $container("api")?.restart === "on-failure"
