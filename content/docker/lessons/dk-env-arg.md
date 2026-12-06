---
title: Build Arguments and Environment Variables
kind: theory_practice
xp: 10
---
=== theory
Docker separates **build-time** variables from **runtime** environment variables:
- `ARG NAME=default` exists only during `docker build` (and can be overridden with `--build-arg NAME=value`).
- `ENV KEY=value` persists inside the built image and is available to running containers.
- You can promote a build argument into runtime configuration:

```dockerfile
ARG APP_VERSION=1.0.0
ENV RELEASE=$APP_VERSION
```
=== task
Configure build and runtime variables in `Dockerfile`:
1. Start from `node:20-alpine`.
2. Declare `ARG APP_VERSION=1.0.0`.
3. Set `ENV NODE_ENV=production` and `ENV APP_PORT=8080` (single or multiple `ENV` lines).
4. Set `ENV RELEASE=$APP_VERSION` so the build arg value flows into runtime `ENV`.
5. Set `WORKDIR /app`, `COPY server.js .`, `EXPOSE $APP_PORT`, and `CMD ["node", "server.js"]`.
=== hint
Place `ARG APP_VERSION=1.0.0` after `FROM node:20-alpine`, then reference `$APP_VERSION` in `ENV RELEASE=$APP_VERSION` and `$APP_PORT` in `EXPOSE $APP_PORT`.
=== setup
==> server.js <==
console.log("App running");
=== starter
FROM node:20-alpine
WORKDIR /app
COPY server.js .
# Declare ARG APP_VERSION=1.0.0, set ENV defaults, EXPOSE $APP_PORT, and set CMD
=== solution
FROM node:20-alpine
ARG APP_VERSION=1.0.0
ENV NODE_ENV=production APP_PORT=8080
ENV RELEASE=$APP_VERSION
WORKDIR /app
COPY server.js .
EXPOSE $APP_PORT
CMD ["node", "server.js"]
=== tests
expr | Declares ARG APP_VERSION=1.0.0 | $image()?.args?.APP_VERSION === "1.0.0"
expr | Sets ENV NODE_ENV=production and APP_PORT=8080 | $image()?.env?.NODE_ENV === "production" && $image()?.env?.APP_PORT === "8080"
expr | Expands APP_VERSION into ENV RELEASE | $image()?.env?.RELEASE === "1.0.0"
expr | Expands APP_PORT in EXPOSE | $image()?.expose.includes("8080")
