---
title: Building Images and Passing Env in Compose
kind: theory_practice
xp: 10
---
=== theory
Instead of pulling a pre-built `image:`, a Compose service can build directly from your local `Dockerfile` using `build:` and inject runtime configuration using `environment:`:

```yaml
services:
  api:
    build:
      context: .
      dockerfile: Dockerfile
      args:
        APP_PORT: 4000
    ports:
      - "4000:4000"
    environment:
      NODE_ENV: production
      LOG_LEVEL: info
```
=== task
Complete `compose.yaml` alongside `Dockerfile`:
1. In `compose.yaml`, configure service `api` to build from `context: .`, `dockerfile: Dockerfile`, passing `args: { APP_PORT: 4000 }`.
2. Map port `"4000:4000"`.
3. Set `environment:` with `NODE_ENV: production` and `LOG_LEVEL: info`.
4. Ensure `Dockerfile` uses `ARG APP_PORT=3000`, `ENV PORT=$APP_PORT`, copies `server.js`, exposes `$PORT`, and runs `CMD ["node", "server.js"]`.
=== hint
Under `api:`, indent `build:` with `context: .`, `dockerfile: Dockerfile`, and `args:` -> `APP_PORT: 4000`.
=== setup
==> server.js <==
console.log("api");
=== starter
==> compose.yaml <==
services:
  api:
    # Configure build (with APP_PORT: 4000), ports, and environment

==> Dockerfile <==
FROM node:20-alpine
ARG APP_PORT=3000
ENV PORT=$APP_PORT
WORKDIR /app
COPY server.js .
EXPOSE $PORT
CMD ["node", "server.js"]
=== solution
==> compose.yaml <==
services:
  api:
    build:
      context: .
      dockerfile: Dockerfile
      args:
        APP_PORT: 4000
    ports:
      - "4000:4000"
    environment:
      NODE_ENV: production
      LOG_LEVEL: info

==> Dockerfile <==
FROM node:20-alpine
ARG APP_PORT=3000
ENV PORT=$APP_PORT
WORKDIR /app
COPY server.js .
EXPOSE $PORT
CMD ["node", "server.js"]
=== tests
expr | Builds api image with APP_PORT=4000 | $image("api:latest")?.env?.PORT === "4000"
expr | Starts api container with port 4000:4000 | $container("api")?.running === true && $container("api")?.ports.includes("4000:4000")
expr | Injects NODE_ENV and LOG_LEVEL into api container | $container("api")?.env?.NODE_ENV === "production" && $container("api")?.env?.LOG_LEVEL === "info"
