---
title: Reading a Multi-Stage Build and Ignore File
kind: theory_practice
xp: 10
---
=== theory
Multi-stage builds frequently fail for two subtle reasons:
1. `COPY --from=<stage>` references a misspelled stage name that does not match `FROM ... AS <stage>`.
2. `.dockerignore` forgets to ignore local secrets like `.env`, allowing `COPY . .` in the builder stage to leak them.
=== task
Read `Dockerfile` and `.dockerignore`, then fix two bugs:
1. In `Dockerfile`: fix `COPY --from=build` so it references the declared `builder` stage (`COPY --from=builder /app/dist ./dist`).
2. In `.dockerignore`: add `.env` so local secrets are excluded during `COPY . .`.
=== hint
Change `--from=build` to `--from=builder` in `Dockerfile`, and add `.env` on a new line in `.dockerignore`.
=== setup
==> package.json <==
{"name":"web-dist"}
==> src/main.ts <==
export const ready = true;
==> .env <==
SECRET_TOKEN=abc123
==> node_modules/lib/index.js <==
module.exports = {};
=== starter
==> Dockerfile <==
FROM node:20-alpine AS builder
WORKDIR /app
COPY . .
RUN npm run build

FROM node:20-alpine AS runtime
WORKDIR /app
COPY --from=build /app/dist ./dist
CMD ["node", "dist/index.js"]

==> .dockerignore <==
node_modules
=== solution
==> Dockerfile <==
FROM node:20-alpine AS builder
WORKDIR /app
COPY . .
RUN npm run build

FROM node:20-alpine AS runtime
WORKDIR /app
COPY --from=builder /app/dist ./dist
CMD ["node", "dist/index.js"]

==> .dockerignore <==
node_modules
.env
=== tests
expr | Fixes COPY --from=builder and builds runtime image | $image()?.stagesCount === 2 && $image()?.copiedFiles.includes("/app/dist") && $image()?.fs["/app/dist/index.js"] !== undefined
expr | Excludes .env in .dockerignore | ($file(".dockerignore") || "").includes(".env") && !$image()?.copiedFiles.includes(".env")
