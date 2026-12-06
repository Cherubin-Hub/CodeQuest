---
title: Challenge: Production-Ready Node Dockerfile
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine everything from this chapter—`ARG`, `ENV`, `.dockerignore`, dependency installation, non-root `USER`, `EXPOSE`, `HEALTHCHECK`, and exec-form `CMD`—to ship a secure production image.
=== task
Complete both `Dockerfile` and `.dockerignore`:
1. In `Dockerfile`:
   - `FROM node:20-alpine`
   - `ARG BUILD_ENV=production`
   - `ENV NODE_ENV=$BUILD_ENV PORT=4000`
   - `WORKDIR /app`
   - `COPY package.json .` and `RUN npm ci --omit=dev`
   - `COPY src src`
   - Create user `svc` (`RUN addgroup -S svc && adduser -S svc -G svc`) and switch with `USER svc`
   - `EXPOSE 4000`
   - `HEALTHCHECK --interval=15s --timeout=3s CMD wget -qO- http://localhost:4000/health || exit 1`
   - `CMD ["node", "src/index.js"]`
2. In `.dockerignore`: exclude `node_modules`, `.env`, and `*.log` (or `logs`).
=== hint
Remember `ARG BUILD_ENV=production` goes after `FROM`, and `ENV NODE_ENV=$BUILD_ENV PORT=4000` passes the build arg value into `NODE_ENV`.
=== setup
==> package.json <==
{"name":"svc","version":"1.0.0"}
==> src/index.js <==
console.log("svc ready");
==> .env <==
API_SECRET=topsecret
==> logs/app.log <==
started
==> node_modules/dep/index.js <==
module.exports = {};
=== starter
==> Dockerfile <==
FROM node:20-alpine
WORKDIR /app
# Add ARG, ENV, COPY package.json, RUN npm ci --omit=dev, COPY src, USER svc, EXPOSE, HEALTHCHECK, CMD

==> .dockerignore <==
# Exclude local secrets, dependencies, and logs
=== solution
==> Dockerfile <==
FROM node:20-alpine
ARG BUILD_ENV=production
ENV NODE_ENV=$BUILD_ENV PORT=4000
WORKDIR /app
COPY package.json .
RUN npm ci --omit=dev
COPY src src
RUN addgroup -S svc && adduser -S svc -G svc
USER svc
EXPOSE 4000
HEALTHCHECK --interval=15s --timeout=3s CMD wget -qO- http://localhost:4000/health || exit 1
CMD ["node", "src/index.js"]

==> .dockerignore <==
node_modules
.env
*.log
logs
=== tests
expr | Sets NODE_ENV=production and PORT=4000 via ARG/ENV | $image()?.env?.NODE_ENV === "production" && $image()?.env?.PORT === "4000"
expr | Installs production dependencies and copies src/index.js | $image()?.runs.some(r => r.includes("npm ci")) && $image()?.copiedFiles.includes("src/index.js")
expr | Uses non-root USER svc and HEALTHCHECK | $image()?.user === "svc" && !!$image()?.healthcheck && $image().healthcheck.includes("4000/health")
expr | Exposes 4000 and sets exec-form CMD | $image()?.expose.includes("4000") && $image()?.cmd?.value.join(" ") === "node src/index.js"
expr | .dockerignore excludes .env, logs, and node_modules | ($file(".dockerignore") || "").includes(".env") && ($file(".dockerignore") || "").includes("node_modules") && (($file(".dockerignore") || "").includes("*.log") || ($file(".dockerignore") || "").includes("logs"))
