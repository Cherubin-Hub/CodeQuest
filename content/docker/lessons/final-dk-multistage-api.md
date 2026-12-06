---
title: Challenge: Multi-Stage Production API Image
kind: mastery
xp: 25
gems: 5
---
=== theory
Put all image-authoring best practices together: strict `.dockerignore`, cache-friendly dependency ordering, multi-stage `builder` → `runtime` separation, `ARG`/`ENV`, `LABEL`, non-root `USER`, `EXPOSE`, and `HEALTHCHECK`.
=== task
Author `Dockerfile` and `.dockerignore` for the `orders-api` TypeScript service:
1. `.dockerignore`: ignore `node_modules`, `.git`, `.env`, and `*.log`.
2. `Dockerfile` stage 1 (`FROM node:20-alpine AS builder`):
   - `WORKDIR /app`
   - `COPY package*.json ./` and `RUN npm ci`
   - `COPY src src` and `RUN npm run build`
3. `Dockerfile` stage 2 (`FROM node:20-alpine AS runtime`):
   - `ARG APP_VERSION=2.0.0`
   - `ENV NODE_ENV=production VERSION=$APP_VERSION PORT=3000`
   - `LABEL service="orders-api" version="2.0.0"`
   - `WORKDIR /app`
   - `COPY --from=builder /app/dist ./dist`
   - `COPY package*.json ./` and `RUN npm ci --omit=dev`
   - Create and switch to non-root user `nodeapp` (`RUN addgroup -S nodeapp && adduser -S nodeapp -G nodeapp`, `USER nodeapp`)
   - `EXPOSE 3000`
   - `HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://localhost:3000/health || exit 1`
   - `CMD ["node", "dist/index.js"]`
=== hint
Copy `package*.json` before `RUN npm ci --omit=dev` in both stages, and place `ARG APP_VERSION=2.0.0` right after `FROM node:20-alpine AS runtime`.
=== setup
==> package.json <==
{"name":"orders-api","version":"2.0.0"}
==> package-lock.json <==
{"lockfileVersion":3}
==> src/server.ts <==
console.log("orders");
==> .env <==
DB_PASS=secret
==> debug.log <==
log
==> node_modules/pkg/index.js <==
module.exports = {};
==> .git/HEAD <==
ref: refs/heads/main
=== starter
==> Dockerfile <==
# Write a 2-stage Dockerfile (builder -> runtime) for orders-api

==> .dockerignore <==
# Exclude node_modules, .git, .env, *.log
=== solution
==> Dockerfile <==
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY src src
RUN npm run build

FROM node:20-alpine AS runtime
ARG APP_VERSION=2.0.0
ENV NODE_ENV=production VERSION=$APP_VERSION PORT=3000
LABEL service="orders-api" version="2.0.0"
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY package*.json ./
RUN npm ci --omit=dev
RUN addgroup -S nodeapp && adduser -S nodeapp -G nodeapp
USER nodeapp
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://localhost:3000/health || exit 1
CMD ["node", "dist/index.js"]

==> .dockerignore <==
node_modules
.git
.env
*.log
=== tests
expr | Uses 2 stages named builder and runtime | $image()?.stagesCount === 2 && $dockerfile()?.stages[0]?.name === "builder" && $dockerfile()?.stages[1]?.name === "runtime"
expr | Copies compiled /app/dist artifact and ignores .env/.git/node_modules | $image()?.copiedFiles.includes("/app/dist") && $image()?.fs["/app/dist/index.js"] !== undefined && !$image()?.copiedFiles.some(f => f === ".env" || f === "debug.log" || f.startsWith("node_modules") || f.startsWith(".git"))
expr | Configures ENV, LABEL, non-root USER nodeapp, EXPOSE 3000, HEALTHCHECK, and CMD | $image()?.env?.NODE_ENV === "production" && $image()?.env?.VERSION === "2.0.0" && $image()?.labels?.service === "orders-api" && $image()?.user === "nodeapp" && $image()?.expose.includes("3000") && !!$image()?.healthcheck && $image()?.cmd?.value.join(" ") === "node dist/index.js"
