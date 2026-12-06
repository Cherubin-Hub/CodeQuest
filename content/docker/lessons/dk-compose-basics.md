---
title: Your First Docker Compose File
kind: theory_practice
xp: 10
---
=== theory
Managing multi-container apps with manual `docker run` commands quickly becomes repetitive. **Docker Compose** describes an entire stack declaratively in `compose.yaml`:

```yaml
services:
  web:
    image: nginx:alpine
    ports:
      - "8080:80"
  redis:
    image: redis:7-alpine
```

Running `docker compose up -d` creates the stack's network and starts every service together.
=== task
Write `compose.yaml` defining two services under `services:`:
1. `web` using image `nginx:alpine`, mapping port `"8080:80"`, with `container_name: web`.
2. `redis` using image `redis:7-alpine`, mapping port `"6379:6379"`, with `container_name: redis`.
=== hint
Use 2-space indentation in YAML (never tabs) and quote port mappings like `"8080:80"`.
=== starter
==> compose.yaml <==
services:
  # Define web and redis services
=== solution
==> compose.yaml <==
services:
  web:
    image: nginx:alpine
    container_name: web
    ports:
      - "8080:80"
  redis:
    image: redis:7-alpine
    container_name: redis
    ports:
      - "6379:6379"
=== tests
expr | Defines web and redis services in compose.yaml | !!$compose()?.services?.web && !!$compose()?.services?.redis
expr | Starts web container on port 8080:80 | $container("web")?.running === true && $container("web")?.image === "nginx:alpine" && $container("web")?.ports.includes("8080:80")
expr | Starts redis container on port 6379:6379 | $container("redis")?.running === true && $container("redis")?.image === "redis:7-alpine" && $container("redis")?.ports.includes("6379:6379")
